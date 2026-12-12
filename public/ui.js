(() => {
	const root = document.documentElement;
	const sidebarButtons = [...document.querySelectorAll('[data-sidebar-toggle]')];

	const startTransitions = () => root.classList.remove('eg-preload');
	requestAnimationFrame(() => requestAnimationFrame(startTransitions));
	window.addEventListener('load', startTransitions, { once: true });

	const syncSidebarButtons = () => {
		const collapsed = root.hasAttribute('data-sidebar-collapsed');
		sidebarButtons.forEach((button) => {
			button.setAttribute('aria-pressed', String(collapsed));
		});
	};

	const sidebar = document.querySelector('.sidebar');
	const sidebarRows = sidebar
		? [...sidebar.querySelectorAll('.top-level a, .top-level .group-label')]
		: [];
	sidebar?.style.setProperty('--eg-row-total', String(sidebarRows.length));

	let sidebarIntroTimer = 0;
	let sidebarRowsInTimer = 0;

	const endSidebarIntro = () => {
		root.classList.remove('eg-sidebar-intro');
		if (sidebarIntroTimer) {
			clearTimeout(sidebarIntroTimer);
			sidebarIntroTimer = 0;
		}
	};

	if (root.classList.contains('eg-sidebar-intro')) {
		sidebarIntroTimer = window.setTimeout(endSidebarIntro, 800);
	}

	const replaySidebarRows = () => {
		if (!sidebar || sidebarRows.length === 0) return;
		endSidebarIntro();
		if (sidebarRowsInTimer) {
			clearTimeout(sidebarRowsInTimer);
			sidebarRowsInTimer = 0;
		}
		sidebar.classList.remove('eg-rows-in');
		void sidebar.offsetWidth;
		sidebar.classList.add('eg-rows-in');
		sidebarRowsInTimer = window.setTimeout(() => {
			sidebar.classList.remove('eg-rows-in');
			sidebarRowsInTimer = 0;
		}, 700);
	};

	let sidebarRowsTimer = 0;

	const clearSidebarRowsOut = () => {
		if (sidebarRowsTimer) {
			clearTimeout(sidebarRowsTimer);
			sidebarRowsTimer = 0;
		}
		sidebar?.classList.remove('eg-rows-out');
	};

	const playSidebarRowsOut = () => {
		if (!sidebar) return;
		clearSidebarRowsOut();
		endSidebarIntro();
		if (sidebarRowsInTimer) {
			clearTimeout(sidebarRowsInTimer);
			sidebarRowsInTimer = 0;
		}
		sidebar.classList.remove('eg-rows-in');
		sidebar.classList.add('eg-rows-out');
		sidebarRowsTimer = window.setTimeout(() => {
			sidebar.classList.remove('eg-rows-out');
			sidebarRowsTimer = 0;
		}, 240);
	};

	const mobileDrawer = matchMedia('(max-width: 49.999rem)');

	const sidebarPane = document.getElementById('starlight__sidebar');

	sidebarPane?.addEventListener('beforetoggle', (event) => {
		const state = event.newState;
		if (mobileDrawer.matches && state === 'closed') playSidebarRowsOut();
	});

	sidebarPane?.addEventListener('toggle', (event) => {
		const state = event.newState;
		if (mobileDrawer.matches && state === 'open') {
			clearSidebarRowsOut();
			replaySidebarRows();
		}
	});

	let tocJumpUntil = 0;
	let revealArticle = null;
	const articleBlocks = [...document.querySelectorAll('.sl-markdown-content > *')];
	const paginationCards = [...document.querySelectorAll('.pagination-links a')];
	if (
		articleBlocks.length > 0 &&
		'IntersectionObserver' in window &&
		!matchMedia('(prefers-reduced-motion: reduce)').matches
	) {
		const initialBlocks = [];
		articleBlocks.forEach((block, index) => {
			const rect = block.getBoundingClientRect();
			const onScreen = rect.top < window.innerHeight && rect.bottom > 0;
			block.classList.add('eg-reveal');
			if (onScreen) {
				block.classList.add('eg-reveal--initial');
				block.style.setProperty(
					'--eg-reveal-i',
					String(Math.min(initialBlocks.length, 7))
				);
				initialBlocks.push(block);
			} else {
				block.style.setProperty('--eg-reveal-i', String(index % 4));
			}
		});

		paginationCards.forEach((card, index) => {
			card.classList.add('eg-reveal');
			card.style.setProperty('--eg-reveal-i', String(index));
		});

		const syncPaginationReveal = () => {
			const viewportHeight = window.innerHeight;
			paginationCards.forEach((card) => {
				const rect = card.getBoundingClientRect();
				if (rect.top < viewportHeight && rect.bottom > 0) {
					if (card.classList.contains('eg-inview')) return;
					card.classList.remove('eg-reveal--snap');
					card.classList.add('eg-inview');
				} else {
					card.classList.remove('eg-inview', 'eg-reveal--snap');
				}
			});
		};

		let lastScrollY = window.scrollY;
		let scrollDirection = 'down';
		let hasScrolled = false;

		const syncScrollDirection = () => {
			const y = window.scrollY;
			if (y === lastScrollY) return;
			scrollDirection = y > lastScrollY ? 'down' : 'up';
			lastScrollY = y;
			hasScrolled = true;
		};

		const sweepRevealState = () => {
			if (!hasScrolled || performance.now() < tocJumpUntil) return;
			const viewportHeight = window.innerHeight;
			const scrollingUp = scrollDirection === 'up';
			const states = articleBlocks.map((block) => ({
				block,
				rect: block.getBoundingClientRect(),
			}));
			states.forEach(({ block, rect }) => {
				if (scrollingUp) {
					if (rect.top >= viewportHeight) {
						block.classList.remove('eg-inview', 'eg-reveal--snap');
						return;
					}
					block.classList.remove('eg-inview');
					block.classList.add('eg-reveal--snap');
					return;
				}

				if (rect.bottom <= 0 || rect.top >= viewportHeight) {
					block.classList.remove('eg-inview', 'eg-reveal--snap');
				}
			});
		};

		window.addEventListener(
			'scroll',
			() => {
				syncScrollDirection();
				sweepRevealState();
				syncPaginationReveal();
			},
			{ passive: true }
		);

		const revealObserver = new IntersectionObserver(
			(entries) => {
				syncScrollDirection();
				entries.forEach((entry) => {
					const block = entry.target;
					if (entry.isIntersecting) {
						if (
							block.classList.contains('eg-inview') ||
							block.classList.contains('eg-reveal--snap')
						) {
							return;
						}

						if (
							hasScrolled &&
							performance.now() >= tocJumpUntil &&
							(scrollDirection === 'up' || entry.boundingClientRect.top < 0)
						) {
							block.classList.add('eg-reveal--snap');
						} else {
							block.classList.add('eg-inview');
						}
						return;
					}
					if (!hasScrolled) return;

					const rect = entry.boundingClientRect;
					if (rect.bottom > 0 && rect.top < window.innerHeight) return;

					block.classList.remove('eg-inview', 'eg-reveal--snap');
				});
			},
			{ rootMargin: '0px 0px -7% 0px', threshold: 0 }
		);

		void document.body.offsetHeight;
		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				initialBlocks.forEach((block) => block.classList.add('eg-inview'));
				articleBlocks.forEach((block) => revealObserver.observe(block));
				syncPaginationReveal();

				if (initialBlocks.length > 0) {
					window.setTimeout(() => {
						initialBlocks.forEach((block) => {
							block.classList.remove('eg-reveal--initial');
							block.style.setProperty(
								'--eg-reveal-i',
								String(articleBlocks.indexOf(block) % 4)
							);
						});
					}, 1000);
				}
			});
		});

		revealArticle = () => {
			tocJumpUntil = performance.now() + 1000;
			window.setTimeout(() => {
				const viewportHeight = window.innerHeight;
				let order = 0;
				articleBlocks.forEach((block) => {
					const rect = block.getBoundingClientRect();
					if (rect.bottom <= 0 || rect.top >= viewportHeight) return;
					if (block.classList.contains('eg-inview')) {
						order += 1;
						return;
					}
					block.classList.remove('eg-reveal--snap');
					block.style.setProperty('--eg-reveal-i', String(Math.min(order, 7)));
					block.classList.add('eg-inview');
					order += 1;
				});
			}, 0);
		};
	}

	root.classList.remove('eg-reveal-ready');

	const toggleForState = (collapsed) =>
		sidebarButtons.find((button) =>
			button.classList.contains(
				collapsed ? 'sidebar-toggle--expand' : 'sidebar-toggle--collapse'
			)
		);

	sidebarButtons.forEach((button) => {
		button.addEventListener('click', () => {
			const collapsed = root.toggleAttribute('data-sidebar-collapsed');
			try {
				localStorage.setItem('eg-sidebar-collapsed', collapsed ? '1' : '0');
			} catch {}
			syncSidebarButtons();

			if (collapsed) {
				playSidebarRowsOut();
			} else {
				clearSidebarRowsOut();
				requestAnimationFrame(replaySidebarRows);
			}

			const next = toggleForState(collapsed);
			if (next && next !== button) next.focus();
		});
	});
	syncSidebarButtons();

	document.querySelectorAll('.sidebar summary').forEach((summary) => {
		summary.tabIndex = -1;
		summary.addEventListener('click', (event) => event.preventDefault());
		summary.addEventListener('keydown', (event) => {
			if (event.key === 'Enter' || event.key === ' ') event.preventDefault();
		});
	});

	window.addEventListener(
		'keydown',
		(event) => {
			if (!(event.ctrlKey || event.metaKey) || event.code !== 'KeyK') return;
			if (event.key.toLowerCase() === 'k') return;

			const search = document.querySelector('site-search');
			const button = search?.querySelector('button[data-open-modal]');
			const dialog = search?.querySelector('dialog');
			if (!button || !dialog) return;

			event.preventDefault();
			event.stopImmediatePropagation();
			if (dialog.open) dialog.close();
			else button.click();
		},
		true
	);

	const searchFrameSelector = 'site-search .dialog-frame';
	let searchPressInside = false;

	window.addEventListener(
		'pointerdown',
		(event) => {
			const target = event.target;
			searchPressInside =
				target instanceof Element && Boolean(target.closest(searchFrameSelector));
		},
		true
	);

	window.addEventListener(
		'click',
		(event) => {
			if (!searchPressInside) return;
			if (!document.querySelector('site-search dialog[open]')) return;

			const target = event.target;
			if (target instanceof Element && target.closest(searchFrameSelector)) return;

			event.stopPropagation();
			event.preventDefault();
		},
		true
	);

	const tocSelector = 'starlight-toc, mobile-starlight-toc';
	const tocLinkSelector =
		'starlight-toc a[href^="#"], mobile-starlight-toc a[href^="#"]';

	if (/^\/(?:en\/)?(?:index\.html)?$/.test(location.pathname)) {
		root.setAttribute('data-eg-home', '');
		const pageTitle = document
			.getElementById('_top')
			?.textContent?.trim();
		if (pageTitle) {
			document.querySelectorAll(tocSelector).forEach((toc) => {
				const top = toc.querySelector('a[href="#_top"]');
				if (top) (top.querySelector('span') ?? top).textContent = pageTitle;
			});
		}
	}

	const tocLinks = (toc) =>
		[...toc.querySelectorAll('a[href^="#"]')].filter((link) => {
			if (!link.hash) return false;
			if (link.hash !== '#_top') return true;
			return getComputedStyle(link.closest('li')).display !== 'none';
		});

	const linkTarget = (link) => {
		try {
			return document.getElementById(decodeURIComponent(link.hash.slice(1)));
		} catch {
			return null;
		}
	};

	const readingLine = () => {
		const header =
			document.querySelector('.page > .header') ?? document.querySelector('header');
		const headerHeight = header ? header.getBoundingClientRect().height : 0;
		const desktopToc = window.matchMedia('(min-width: 64rem)').matches;
		const mobileNav = desktopToc
			? null
			: document.querySelector('mobile-starlight-toc nav');
		const mobileHeight = mobileNav ? mobileNav.getBoundingClientRect().height : 0;
		return headerHeight + mobileHeight + 32;
	};

	const tailStep = 64;

	const currentLinkFor = (toc, line) => {
		const links = tocLinks(toc);
		if (links.length === 0) return null;

		const y = window.scrollY;
		const max = Math.max(
			0,
			document.documentElement.scrollHeight - window.innerHeight
		);

		const starts = links.map((link) => {
			const heading = linkTarget(link);
			return heading ? heading.getBoundingClientRect().top + y - line : null;
		});

		let groupStart = -1;
		for (let i = 0; i < links.length; i += 1) {
			if (starts[i] !== null && starts[i] > max) {
				groupStart = i;
				break;
			}
		}

		if (groupStart > 0) {
			while (groupStart > 0) {
				const count = links.length - groupStart;
				const anchor = Math.max(0, max - count * tailStep);
				const previous = starts[groupStart - 1];
				if (previous === null || anchor >= previous) break;
				groupStart -= 1;
			}
		}

		let current = 0;
		const naturalEnd = groupStart < 0 ? links.length : groupStart;
		for (let i = 0; i < naturalEnd; i += 1) {
			const start = starts[i];
			if (start !== null && start <= y) current = i;
		}

		if (groupStart >= 0) {
			const count = links.length - groupStart;
			const anchor = Math.max(0, max - count * tailStep);
			const span = max - anchor;
			if (span <= 0) {
				current = groupStart === 0 ? 0 : groupStart - 1;
			} else {
				for (let i = groupStart; i < links.length; i += 1) {
					const at = anchor + (span * (i - groupStart + 1)) / count;
					if (at <= y) current = i;
				}
			}
		}

		return links[current];
	};

	const takeOverToc = (toc) => {
		if (toc.egSetCurrent) return true;

		let proto = Object.getPrototypeOf(toc);
		while (proto && proto !== HTMLElement.prototype) {
			const descriptor = Object.getOwnPropertyDescriptor(proto, 'current');
			if (descriptor && typeof descriptor.set === 'function') {
				let authoritative = false;
				Object.defineProperty(toc, 'current', {
					configurable: true,
					set(link) {
						if (!authoritative || !link) return;
						descriptor.set.call(toc, link);
					},
				});
				toc.egSetCurrent = (link) => {
					authoritative = true;
					try {
						toc.current = link;
					} finally {
						authoritative = false;
					}
				};
				return true;
			}
			proto = Object.getPrototypeOf(proto);
		}
		return false;
	};

	const releaseTocPins = () => {
		document.querySelectorAll(tocSelector).forEach((toc) => {
			toc.egPinned = null;
		});
	};

	const pinTocLink = (link) => {
		document.querySelectorAll(tocSelector).forEach((toc) => {
			if (!takeOverToc(toc)) return;
			const match = [...toc.querySelectorAll('a[href^="#"]')].find(
				(item) => item.hash === link.hash
			);
			if (!match) return;
			toc.egPinned = match;
			toc.egSetCurrent(match);
		});
	};

	const syncToc = () => {
		const line = readingLine();
		document.querySelectorAll(tocSelector).forEach((toc) => {
			if (!toc.matches(':defined') || !toc.getClientRects().length) return;
			if (!takeOverToc(toc)) return;
			if (toc.egPinned) {
				toc.egSetCurrent(toc.egPinned);
				return;
			}
			const link = currentLinkFor(toc, line);
			if (link) toc.egSetCurrent(link);
		});
	};

	document.addEventListener(
		'click',
		(event) => {
			const target = event.target;
			if (!(target instanceof Element)) return;
			const link = target.closest(tocLinkSelector);
			if (link) {
				pinTocLink(link);
				revealArticle?.();
			}
		},
		true
	);

	['wheel', 'touchstart', 'keydown'].forEach((type) => {
		window.addEventListener(type, releaseTocPins, {
			capture: true,
			passive: true,
		});
	});

	document.addEventListener(
		'pointerdown',
		(event) => {
			const target = event.target;
			if (target instanceof Element && target.closest(tocLinkSelector)) {
				return;
			}
			releaseTocPins();
		},
		true
	);

	const prepareToc = () => {
		document.querySelectorAll(tocSelector).forEach((toc) => {
			takeOverToc(toc);
		});
		syncToc();
	};

	window.addEventListener('scroll', syncToc, { passive: true });
	window.addEventListener('resize', syncToc);
	window.addEventListener('load', syncToc);
	document.fonts?.ready.then(syncToc).catch(() => {});

	customElements.whenDefined('starlight-toc').then(prepareToc).catch(() => {});
	customElements
		.whenDefined('mobile-starlight-toc')
		.then(prepareToc)
		.catch(() => {});
	prepareToc();
})();
