/*
 * Small progressive enhancements shared by every page.
 * Loaded with `defer`, so the DOM is parsed before this runs.
 */
(() => {
	/* ---------------------------------------------------------------------
	 * Collapsible desktop sidebar.
	 * The `<html data-sidebar-collapsed>` attribute is restored inline in
	 * <head> to avoid a flash before this file runs.
	 * ------------------------------------------------------------------- */
	const root = document.documentElement;
	const sidebarButtons = [...document.querySelectorAll('[data-sidebar-toggle]')];

	// `<head>` adds this before first paint so a restored collapsed sidebar is
	// applied without animating. Drop it after the first painted frame.
	const startTransitions = () => root.classList.remove('eg-preload');
	requestAnimationFrame(() => requestAnimationFrame(startTransitions));
	window.addEventListener('load', startTransitions, { once: true });

	const syncSidebarButtons = () => {
		const collapsed = root.hasAttribute('data-sidebar-collapsed');
		sidebarButtons.forEach((button) => {
			button.setAttribute('aria-pressed', String(collapsed));
		});
	};

	/* ---------------------------------------------------------------------
	 * Row entrance: sidebar links, search results and TOC entries share the
	 * same rise-and-fade. Sidebar rows replay whenever the pane is opened,
	 * and close with a shorter reverse stagger on mobile.
	 * ------------------------------------------------------------------- */
	const sidebar = document.querySelector('.sidebar');
	const sidebarRows = sidebar
		? [...sidebar.querySelectorAll('.top-level a, .top-level .group-label')]
		: [];
	sidebar?.style.setProperty('--eg-row-total', String(sidebarRows.length));

	// `<head>` marks the first visit of the session with `eg-sidebar-intro`;
	// the rows animate once from that flag, then it is dropped so navigating
	// between docs pages does not replay the cascade.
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

	// Popover toggle events are dispatched on the popover element itself and do
	// not bubble, so they have to be observed on the drawer pane rather than on
	// its `.sidebar` wrapper.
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

	/* ---------------------------------------------------------------------
	 * Viewport reveal: article blocks fade up when they enter the viewport
	 * from below while the reader moves down. Entering while scrolling up
	 * only makes the block visible, without replaying the entrance in
	 * reverse. A block that has fully left re-arms, so every downward pass
	 * animates it again.
	 * ------------------------------------------------------------------- */
	const articleBlocks = [...document.querySelectorAll('.sl-markdown-content > *')];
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

		// Direction is sampled from real scroll movement. Before the first
		// scroll, a non-intersecting block is usually a layout shift from font
		// loading, not a block that left the viewport; keep it visible so the
		// initial cascade never fades content out.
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

		// IntersectionObserver reports crossings, not absolute state. A block
		// can be marked visible and then skipped over so quickly that its exit
		// is never delivered, leaving `eg-reveal--snap` behind. Sweeping the
		// geometry on every scroll frame makes re-arming deterministic: any
		// block that is fully outside loses its visible state, so the next
		// downward entrance always starts the keyframes again.
		let revealSweepFrame = 0;
		const sweepRevealState = () => {
			revealSweepFrame = 0;
			if (!hasScrolled) return;
			articleBlocks.forEach((block) => {
				if (
					!block.classList.contains('eg-inview') &&
					!block.classList.contains('eg-reveal--snap')
				) {
					return;
				}
				const rect = block.getBoundingClientRect();
				if (rect.bottom > 0 && rect.top < window.innerHeight) return;
				block.classList.remove('eg-inview', 'eg-reveal--snap');
			});
		};

		window.addEventListener(
			'scroll',
			() => {
				syncScrollDirection();
				if (!revealSweepFrame) {
					revealSweepFrame = requestAnimationFrame(sweepRevealState);
				}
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
						if (hasScrolled && scrollDirection === 'up') {
							block.classList.add('eg-reveal--snap');
						} else {
							block.classList.add('eg-inview');
						}
						return;
					}
					if (!hasScrolled) return;
					// The observer root is inset at the bottom; keep a block
					// visible while any part of it is still on screen. It can
					// replay after it has left completely.
					const rect = entry.boundingClientRect;
					if (rect.bottom > 0 && rect.top < window.innerHeight) return;
					// Fully outside. Drop both visible states so the next downward
					// entrance starts the keyframes from opacity 0 again; a block
					// re-entering while scrolling up will simply snap in.
					block.classList.remove('eg-inview', 'eg-reveal--snap');
				});
			},
			{ rootMargin: '0px 0px -7% 0px', threshold: 0 }
		);

		// Paint the hidden state once before starting the entrance cascade.
		void document.body.offsetHeight;
		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				initialBlocks.forEach((block) => block.classList.add('eg-inview'));
				articleBlocks.forEach((block) => revealObserver.observe(block));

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
	}

	// The flag hid every block before first paint. From here on the reveal
	// classes own the state; the swap above happens in one style change, so
	// nothing flashes in between.
	root.classList.remove('eg-reveal-ready');

	// Each state has exactly one visible control: the header button expands a
	// collapsed sidebar, the sidebar brand button collapses an open one.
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
			} catch {
				/* Ignore unavailable storage. */
			}
			syncSidebarButtons();

			if (collapsed) {
				playSidebarRowsOut();
			} else {
				clearSidebarRowsOut();
				requestAnimationFrame(replaySidebarRows);
			}

			// The clicked control belongs to the state we just left, so hand
			// keyboard focus to the counterpart that is now visible. Focus moved
			// programmatically after a pointer click does not raise a focus ring;
			// after a key press it does, which is what keyboard users expect.
			const next = toggleForState(collapsed);
			if (next && next !== button) next.focus();
		});
	});
	syncSidebarButtons();

	/* ---------------------------------------------------------------------
	 * Sidebar group labels are labels, not disclosures.
	 * The design hides the caret and disables pointer interaction, but
	 * Starlight still renders each group as <details><summary>. Left alone,
	 * the summary stays in the tab order and Enter/Space collapses the only
	 * navigation group with no visible control to reopen it.
	 * ------------------------------------------------------------------- */
	document.querySelectorAll('.sidebar summary').forEach((summary) => {
		summary.tabIndex = -1;
		summary.addEventListener('click', (event) => event.preventDefault());
		summary.addEventListener('keydown', (event) => {
			if (event.key === 'Enter' || event.key === ' ') event.preventDefault();
		});
	});

	/* ---------------------------------------------------------------------
	 * Ctrl/Cmd + K search shortcut.
	 * Starlight matches `event.key`, which fails on non-Latin keyboard
	 * layouts. Only step in when the Latin key is not produced: opening the
	 * dialog here and letting Starlight's own handler run as well would
	 * immediately toggle it closed again.
	 * ------------------------------------------------------------------- */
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

	/* ---------------------------------------------------------------------
	 * Search: only a press that starts outside the panel may close it.
	 * Starlight closes the search on any window click outside `.dialog-frame`,
	 * including the click produced when a text selection started inside the
	 * input is released over the backdrop. Remember where the press began and
	 * swallow the closing click when the drag started inside the panel.
	 * ------------------------------------------------------------------- */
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

	/* ---------------------------------------------------------------------
	 * Table of contents scroll spy.
	 *
	 * Starlight highlights a heading only while it intersects a 53px band
	 * under the header. Short sections leave that band before they are read,
	 * and several overlapping intersections make the highlight jump between
	 * neighbours. This replaces the band with a deterministic rule: the
	 * current item is the last heading above a fixed reading line, and
	 * headings that would end up below the line with no scroll left are
	 * spread over the final scroll stretch so short closing sections are
	 * still reachable.
	 *
	 * Starlight's own IntersectionObserver keeps writing `current` while its
	 * narrow band crosses several short sections, so its writes are silenced
	 * on the instance and only this script is allowed to move the highlight.
	 * That removes the back-and-forth jumps instead of racing the observer.
	 * ------------------------------------------------------------------- */
	const tocSelector = 'starlight-toc, mobile-starlight-toc';
	const tocLinkSelector =
		'starlight-toc a[href^="#"], mobile-starlight-toc a[href^="#"]';

	// Starlight renders an "Overview" entry pointing at `#_top`. It stays
	// hidden on inner pages and becomes the first topic entry on the first
	// page, labelled with the page title ("Обзор и FAQ" / "Overview & FAQ").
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

	// The line sits just below the header, or below the mobile TOC bar when
	// that bar is visible (below the 1024px desktop breakpoint).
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

	// The current item is the last heading above the reading line. At the end
	// of a page a heading can sit below the line with no scroll left to move it
	// past. The closing group of such headings is spread over the last scroll
	// stretch, and the group grows backwards until the previous section keeps
	// its own readable window. Every section therefore becomes current at some
	// point, and the highlight only ever moves downwards.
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

		// First heading that can no longer be brought above the reading line.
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
				// The page does not scroll: keep the first section until a TOC
				// entry is chosen explicitly.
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

	// Take ownership of the element's `current` accessor. Native observer
	// writes are ignored; `egSetCurrent` is the only path that reaches the
	// original setter (and, on mobile, keeps `.display-current` in sync).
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

	// A clicked entry stays current until the reader scrolls or interacts with
	// the page again. Short closing sections cannot reach the reading line, so
	// without this the last entry would win the highlight even when another
	// entry was just chosen.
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
			if (link) pinTocLink(link);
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

	// Scroll events already arrive at most once per frame, so update in place.
	// Deferring to requestAnimationFrame adds a visible one-frame lag and stops
	// entirely in background tabs, where frames are throttled.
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
