<script lang="ts">
	import { enhance } from '$app/forms';
	import { routes } from '$lib/config/routes';
	import '$lib/styles/index.css';

	let { form }: { form: any } = $props();
</script>

<svelte:head>
	<title>Register - Todo App</title>
	<meta name="description" content="Create a new account" />
</svelte:head>

<section class="page-section">
	<div class="page-header">
		<h1>Register</h1>
		<p>Create an account to get started</p>
	</div>

	<form method="POST" action="?/register" use:enhance style="background-color: rgba(255, 255, 255, 0.45); border-radius: 8px; padding: 2rem; display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px; margin: 0 auto;">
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
				placeholder="Enter your password (min 8 characters)"
				autocomplete="new-password"
				minlength="8"
			/>
			<small>Must be at least 8 characters</small>
		</div>

		<div class="form-group">
			<label for="confirmPassword">
				Confirm Password <span class="required">*</span>
			</label>
			<input
				type="password"
				id="confirmPassword"
				name="confirmPassword"
				required
				placeholder="Confirm your password"
				autocomplete="new-password"
				minlength="8"
			/>
		</div>

		<div class="form-actions">
			<button type="submit" class="button primary">Register</button>
		</div>

		<div style="text-align: center; margin-top: 1rem;">
			<p style="margin: 0;">
				Already have an account? <a href={routes.auth.login} style="color: var(--color-theme-1); text-decoration: underline;">Login here</a>
			</p>
		</div>
	</form>
</section>
