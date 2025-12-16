<script lang="ts">
	import { routes } from '$lib/config/routes';
	import { enhance } from '$app/forms';
	import '$lib/styles/index.css';

	let { form }: { form: any } = $props();
</script>

<svelte:head>
	<title>Create Todo - Todo App</title>
	<meta name="description" content="Create a new todo" />
</svelte:head>

<section class="page-section">
	<div class="page-header">
		<h1>Create New Todo</h1>
		<a href={routes.todos.list} class="button secondary">Back to Todos</a>
	</div>

	<form method="POST" action="?/create" use:enhance style="background-color: rgba(255, 255, 255, 0.45); border-radius: 8px; padding: 2rem; display: flex; flex-direction: column; gap: 1.5rem;">
		{#if form?.error}
			<div class="error-message" role="alert">
				{form.error}
			</div>
		{/if}

		<div class="form-group">
			<label for="title">
				Title <span class="required">*</span>
			</label>
			<input
				type="text"
				id="title"
				name="title"
				value={form?.title || ''}
				required
				maxlength="200"
				placeholder="Enter todo title"
				aria-describedby={form?.error ? 'error-message' : undefined}
			/>
			<small>Maximum 200 characters</small>
		</div>

		<div class="form-group">
			<label for="description">Description</label>
			<textarea
				id="description"
				name="description"
				rows="5"
				maxlength="1000"
				placeholder="Enter todo description (optional)"
			>{form?.description || ''}</textarea>
			<small>Maximum 1000 characters</small>
		</div>

		<div class="form-actions">
			<button type="submit" class="button primary">Create Todo</button>
			<a href={routes.todos.list} class="button secondary">Cancel</a>
		</div>
	</form>
</section>


