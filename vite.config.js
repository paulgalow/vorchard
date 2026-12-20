import { sveltekit } from '@sveltejs/kit/vite';

/** @type {import('vitest/config').UserConfig} */
const config = {
	plugins: [sveltekit()],
	test: {
		include: ['src/**/*.test.ts']
	}
};

export default config;
