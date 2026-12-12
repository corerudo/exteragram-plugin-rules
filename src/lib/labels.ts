export function sidebarToggleLabel(lang: string): string {
	return lang.startsWith('en')
		? 'Toggle sidebar'
		: 'Свернуть или развернуть меню';
}
