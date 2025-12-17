<script lang="ts">
	import { enhance } from '$app/forms';
	import { routes } from '$lib/config/routes';
	import '$lib/styles/index.css';

	let { form }: { form: any } = $props();
</script>

<svelte:head>
	<title>Login - Todo App</title>
	<meta name="description" content="Login to your account" />
</svelte:head>

<section class="page-section">
	<div class="page-header">
		<h1>Login</h1>
		<p>Sign in to access your todos</p>
	</div>

	<form method="POST" action="?/login" use:enhance style="background-color: rgba(255, 255, 255, 0.45); border-radius: 8px; padding: 2rem; display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px; margin: 0 auto;">
		{#if form?.error}
			<div class="error-message" role="alert">
				{form.error}
			</div>
		{/if}

		<div class="form-group">
			<label for="email">
				Email <span class="required">*</span>
			</label>
			<input
				type="email"
				id="email"
				name="email"
				value={form?.email || ''}
				required
				placeholder="Enter your email"
				autocomplete="email"
			/>
		</div>

		<div class="form-group">
			<label for="password">
				Password <span class="required">*</span>
			</label>
			<input
				type="password"
				id="password"
				name="password"
				required
				placeholder="Enter your password"
				autocomplete="current-password"
			/>
		</div>

		<div class="form-actions">
			<button type="submit" class="button primary">Login</button>
		</div>

		<div style="text-align: center; margin-top: 1rem;">
			<p style="margin: 0;">
				Don't have an account? <a href={routes.auth.register} style="color: var(--color-theme-1); text-decoration: underline;">Register here</a>
			</p>
		</div>
	</form>
</section>
