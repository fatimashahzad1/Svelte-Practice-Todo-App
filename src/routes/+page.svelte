<script lang="ts">
	import { routes } from '$lib/config/routes';
	import '$lib/styles/index.css';
</script>

<svelte:head>
	<title>Todo App - Home</title>
	<meta name="description" content="Manage your todos efficiently" />
</svelte:head>

<section>
	<h1>Welcome to Todo App</h1>
	<p>Organize your tasks and stay productive</p>

	<div class="actions">
		<a href={routes.todos.list} class="button primary">View All Todos</a>
		<a href={routes.todos.create} class="button secondary">Create New Todo</a>
	</div>

	<div class="features">
		<h2>Features</h2>
		<ul>
			<li>Create and manage todos</li>
			<li>Mark tasks as complete</li>
			<li>Edit and update your todos</li>
			<li>Delete todos you no longer need</li>
		</ul>
	</div>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		flex: 0.6;
		gap: 2rem;
		text-align: center;
	}

	h1 {
		font-size: 2.5rem;
		margin: 0;
		color: var(--color-theme-1);
	}

	p {
		font-size: 1.2rem;
		margin: 0;
	}

	.actions {
		display: flex;
		gap: 1rem;
		flex-wrap: wrap;
		justify-content: center;
	}

	.features {
		margin-top: 2rem;
		text-align: left;
		max-width: 30rem;
	}

	.features h2 {
		text-align: center;
		margin-bottom: 1rem;
	}

	.features ul {
		list-style: none;
		padding: 0;
	}

	.features li {
		padding: 0.5rem 0;
		padding-left: 1.5rem;
		position: relative;
	}

	.features li::before {
		content: '✓';
		position: absolute;
		left: 0;
		color: var(--color-theme-1);
		font-weight: bold;
	}

	@media (min-width: 720px) {
		h1 {
			font-size: 3rem;
		}
	}
</style>
