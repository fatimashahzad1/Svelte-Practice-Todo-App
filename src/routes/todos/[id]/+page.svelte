<script lang="ts">
	import type { PageData } from './$types';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';

	let { data, form }: { data: PageData; form: any } = $props();

	let editing = $state(false);
	let showDeleteConfirm = $state(false);

	function formatDate(date: Date): string {
		return new Date(date).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	function toggleEdit() {
		editing = !editing;
		showDeleteConfirm = false;
	}

	function cancelEdit() {
		editing = false;
	}

	function toggleDeleteConfirm() {
		showDeleteConfirm = !showDeleteConfirm;
	}
</script>

<svelte:head>
	<title>{data.todo.title} - Todo App</title>
	<meta name="description" content={data.todo.description || 'View todo details'} />
</svelte:head>

<section>
	<div class="header">
		<a href={resolve('/todos')} class="back-link">← Back to Todos</a>
		<div class="actions">
			{#if !editing}
				<button onclick={toggleEdit} class="button secondary">Edit</button>
			{/if}
		</div>
	</div>

	{#if form?.error}
		<div class="error-message" role="alert">
			{form.error}
		</div>
	{/if}

	{#if editing}
		<form method="POST" action="?/update" use:enhance>
			<div class="form-group">
				<label for="title">
					Title <span class="required">*</span>
				</label>
				<input
					type="text"
					id="title"
					name="title"
					value={data.todo.title}
					required
					maxlength="200"
				/>
			</div>

			<div class="form-group">
				<label for="description">Description</label>
				<textarea
					id="description"
					name="description"
					rows="5"
					maxlength="1000"
				>{data.todo.description}</textarea>
			</div>

			<div class="form-group">
				<label class="checkbox-label">
					<input
						type="checkbox"
						name="completed"
						value="true"
						checked={data.todo.completed}
					/>
					<span>Mark as completed</span>
				</label>
			</div>

			<div class="form-actions">
				<button type="submit" class="button primary">Save Changes</button>
				<button type="button" onclick={cancelEdit} class="button secondary">Cancel</button>
			</div>
		</form>
	{:else}
		<div class="todo-details">
			<div class="todo-header">
				<h1 class={data.todo.completed ? 'completed' : ''}>{data.todo.title}</h1>
				<span class="status-badge" class:completed={data.todo.completed}>
					{data.todo.completed ? '✓ Completed' : '○ Pending'}
				</span>
			</div>

			{#if data.todo.description}
				<div class="description">
					<h2>Description</h2>
					<p>{data.todo.description}</p>
				</div>
			{:else}
				<div class="description">
					<p class="empty">No description provided</p>
				</div>
			{/if}

			<div class="metadata">
				<div class="meta-item">
					<strong>Created:</strong>
					<time datetime={data.todo.createdAt.toISOString()}>
						{formatDate(data.todo.createdAt)}
					</time>
				</div>
				<div class="meta-item">
					<strong>Last Updated:</strong>
					<time datetime={data.todo.updatedAt.toISOString()}>
						{formatDate(data.todo.updatedAt)}
					</time>
				</div>
			</div>

			<div class="danger-zone">
				<h2>Danger Zone</h2>
				{#if !showDeleteConfirm}
					<button onclick={toggleDeleteConfirm} class="button danger">Delete Todo</button>
				{:else}
					<div class="delete-confirm">
						<p>Are you sure you want to delete this todo? This action cannot be undone.</p>
						<form method="POST" action="?/delete" use:enhance>
							<div class="form-actions">
								<button type="submit" class="button danger">Yes, Delete</button>
								<button type="button" onclick={toggleDeleteConfirm} class="button secondary">
									Cancel
								</button>
							</div>
						</form>
					</div>
				{/if}
			</div>
		</div>
	{/if}
</section>

<style>
	section {
		width: 100%;
		max-width: 48rem;
		margin: 0 auto;
	}

	.header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1.5rem;
		flex-wrap: wrap;
		gap: 1rem;
	}

	.back-link {
		color: var(--color-theme-1);
		text-decoration: none;
		font-weight: 600;
		transition: opacity 0.2s;
	}

	.back-link:hover {
		opacity: 0.8;
		text-decoration: underline;
	}

	.actions {
		display: flex;
		gap: 1rem;
	}

	.button {
		padding: 0.75rem 1.5rem;
		border-radius: 4px;
		text-decoration: none;
		font-weight: 600;
		transition: all 0.2s;
		border: 2px solid transparent;
		cursor: pointer;
		font-size: 1rem;
		font-family: inherit;
	}

	.button.primary {
		background-color: var(--color-theme-1);
		color: white;
		border: none;
	}

	.button.primary:hover {
		background-color: #cc3100;
	}

	.button.secondary {
		background-color: transparent;
		color: var(--color-theme-1);
		border-color: var(--color-theme-1);
	}

	.button.secondary:hover {
		background-color: var(--color-theme-1);
		color: white;
	}

	.button.danger {
		background-color: #dc3545;
		color: white;
		border: none;
	}

	.button.danger:hover {
		background-color: #c82333;
	}

	.error-message {
		background-color: rgba(255, 62, 0, 0.1);
		color: var(--color-theme-1);
		padding: 1rem;
		border-radius: 4px;
		border: 1px solid var(--color-theme-1);
		font-weight: 600;
		margin-bottom: 1.5rem;
	}

	form {
		background-color: rgba(255, 255, 255, 0.45);
		border-radius: 8px;
		padding: 2rem;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	label {
		font-weight: 600;
		color: var(--color-text);
	}

	.required {
		color: var(--color-theme-1);
	}

	input[type="text"],
	textarea {
		padding: 0.75rem;
		border: 2px solid rgba(0, 0, 0, 0.1);
		border-radius: 4px;
		font-size: 1rem;
		font-family: inherit;
		transition: border-color 0.2s;
	}

	input[type="text"]:focus,
	textarea:focus {
		outline: none;
		border-color: var(--color-theme-1);
	}

	textarea {
		resize: vertical;
		min-height: 100px;
	}

	.checkbox-label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		cursor: pointer;
	}

	input[type="checkbox"] {
		width: 1.25rem;
		height: 1.25rem;
		cursor: pointer;
	}

	.form-actions {
		display: flex;
		gap: 1rem;
		justify-content: flex-end;
		flex-wrap: wrap;
		margin-top: 0.5rem;
	}

	.todo-details {
		background-color: rgba(255, 255, 255, 0.45);
		border-radius: 8px;
		padding: 2rem;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.todo-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
		flex-wrap: wrap;
	}

	h1 {
		margin: 0;
		font-size: 2rem;
		color: var(--color-theme-1);
		flex: 1;
		word-break: break-word;
	}

	h1.completed {
		text-decoration: line-through;
		opacity: 0.7;
	}

	.status-badge {
		padding: 0.5rem 1rem;
		border-radius: 16px;
		font-size: 0.875rem;
		font-weight: 600;
		white-space: nowrap;
		background-color: rgba(255, 62, 0, 0.1);
		color: var(--color-theme-1);
	}

	.status-badge.completed {
		background-color: rgba(64, 117, 166, 0.1);
		color: var(--color-theme-2);
	}

	.description h2 {
		margin: 0 0 0.5rem 0;
		font-size: 1.25rem;
	}

	.description p {
		margin: 0;
		line-height: 1.6;
		white-space: pre-wrap;
		word-break: break-word;
	}

	.description p.empty {
		opacity: 0.5;
		font-style: italic;
	}

	.metadata {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding-top: 1.5rem;
		border-top: 1px solid rgba(0, 0, 0, 0.1);
	}

	.meta-item {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.meta-item strong {
		font-weight: 600;
	}

	.meta-item time {
		color: var(--color-text);
		opacity: 0.8;
	}

	.danger-zone {
		padding-top: 1.5rem;
		border-top: 2px solid rgba(220, 53, 69, 0.2);
		margin-top: 1rem;
	}

	.danger-zone h2 {
		margin: 0 0 1rem 0;
		font-size: 1.25rem;
		color: #dc3545;
	}

	.delete-confirm {
		background-color: rgba(220, 53, 69, 0.05);
		padding: 1rem;
		border-radius: 4px;
		border: 1px solid rgba(220, 53, 69, 0.2);
	}

	.delete-confirm p {
		margin: 0 0 1rem 0;
		font-weight: 600;
	}

	@media (max-width: 640px) {
		.header {
			flex-direction: column;
			align-items: stretch;
		}

		.form-actions {
			flex-direction: column;
		}

		.form-actions .button {
			width: 100%;
		}
	}
</style>

