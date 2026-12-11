/** Shared UI labels that are used by more than one component. */
export function sidebarToggleLabel(lang: string): string {
	return lang.startsWith('en')
		? 'Toggle sidebar'
		: 'Свернуть или развернуть меню';
}
