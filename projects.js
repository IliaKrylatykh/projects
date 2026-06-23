/**
 * Projects: title, short text, links, optional image.
 * demoUrl — optional live build (relative path or external URL).
 * repoUrl — optional; omit for demo-only cards.
 */
window.PORTFOLIO_PROJECTS = [
	{
		id: 'rectango',
		title: 'Rectango',
		description:
			'Relaxing puzzle game about fitting colored rectangle patches onto the board. Built with PixiJS.',
		image: 'assets/screenshots/rectango.png',
		demoUrl: 'games/dist/',
		tag: 'game',
	},
	{
		id: 'mineluck',
		title: 'MineLuck',
		description:
			'Mining-themed slot machine in the browser. Built with PixiJS, React and Webpack.',
		image: 'assets/screenshots/mineluck.png',
		repoUrl: 'https://github.com/iliakrylatykh/mineluck',
		demoUrl: 'https://iliakrylatykh.github.io/mineluck/',
		tag: 'game',
	},
]
