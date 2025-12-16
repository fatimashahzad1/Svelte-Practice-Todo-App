<script lang="ts">
	import type { PageData } from './$types';
	import { routes } from '$lib/config/routes';
	import '$lib/styles/index.css';

	let { data }: { data: PageData } = $props();

	function formatDate(date: Date): string {
		return new Date(date).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>Todos - Todo App</title>
	<meta name="description" content="View all your todos" />
</svelte:head>

<section class="page-section">
	<div class="page-header">
		<h1>My Todos</h1>
		<a href={routes.todos.create} class="button primary">Create New Todo</a>
	</div>

	{#if data.todos.length === 0}
		<div class="empty-state">
			<p>No todos yet. Create your first todo to get started!</p>
			<a href={routes.todos.create} class="button primary">Create Todo</a>
		</div>
	{:else}
		<div class="grid grid-auto-fill">
			{#each data.todos as todo (todo.id)}
				<a href={routes.todos.detail(todo.id)} class="card">
					<div class="card-header">
						<h3 class="card-title" class:completed={todo.completed}>{todo.title}</h3>
						<span class="status-badge" class:completed={todo.completed}>
							{todo.completed ? '✓ Done' : '○ Pending'}
						</span>
					</div>
					<div class="card-body">
						{#if todo.description}
							<p style="display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; margin: 0;">
								{todo.description}
							</p>
						{:else}
							<p style="opacity: 0.5; font-style: italic; margin: 0;">No description</p>
						{/if}
					</div>
					<div class="card-footer">
						<time datetime={todo.createdAt.toISOString()}>
							Created: {formatDate(todo.createdAt)}
						</time>
					</div>
				</a>
			{/each}
		</div>
	{/if}
</section>


