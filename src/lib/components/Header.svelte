<script lang="ts">
	import { page } from '$app/state';
	import { routes } from '$lib/config/routes';
	import { navItems, isNavItemActive } from '$lib/config/routes';
	import { enhance } from '$app/forms';
	import '$lib/styles/components/header.css';

	let { user }: { user: { userId: string } | null } = $props();
</script>

<header>
	<div class="logo">
		<a href={routes.home}>
			<h1>Todo App</h1>
		</a>
	</div>

	<nav>
		<ul>
			{#if user}
				{#each navItems as item}
					<li aria-current={isNavItemActive(item, page.url.pathname) ? 'page' : undefined}>
						<a href={item.href}>{item.label}</a>
					</li>
				{/each}
				<li>
					<form method="POST" action={routes.auth.logout} use:enhance>
						<button type="submit" class="button-link">Logout</button>
					</form>
				</li>
			{:else}
				<li>
					<a href={routes.auth.login}>Login</a>
				</li>
				<li>
					<a href={routes.auth.register}>Register</a>
				</li>
			{/if}
		</ul>
	</nav>
</header>

<style>
	.button-link {
		background: none;
		border: none;
		color: inherit;
		cursor: pointer;
		font: inherit;
		text-decoration: none;
		padding: 0;
	}

	.button-link:hover {
		text-decoration: underline;
		opacity: 0.8;
	}
</style>

