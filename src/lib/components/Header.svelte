<script lang="ts">
	import { page } from '$app/state';
	import { routes } from '$lib/config/routes';
	import { navItems, isNavItemActive } from '$lib/config/routes';
	import '$lib/styles/components/header.css';
</script>

<header>
	<div class="logo">
		<a href={routes.home}>
			<h1>Todo App</h1>
		</a>
	</div>

	<nav>
		<ul>
			{#each navItems as item}
				<li aria-current={isNavItemActive(item, page.url.pathname) ? 'page' : undefined}>
					<a href={item.href}>{item.label}</a>
				</li>
			{/each}
		</ul>
	</nav>
</header>

