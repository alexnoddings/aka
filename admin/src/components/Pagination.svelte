<script lang="ts">
	interface Props {
		currentPage: number;
		totalPages: number;
		/** Builds the link for a page. Defaults to `?page=N`, which drops any other query parameters. */
		href?: (page: number) => string;
	}
	let { currentPage, totalPages, href = (page) => `?page=${page}` }: Props = $props();
</script>

{#if totalPages > 1}
	<div class="card__footer pagination">
		{#if currentPage > 1}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- query-only href, relative to the current page -->
			<a href={href(currentPage - 1)} class="button button--secondary">Previous</a>
		{:else}
			<span class="button button--secondary button--disabled" aria-disabled="true">Previous</span>
		{/if}
		<span class="pagination__info">Page {currentPage} of {totalPages}</span>
		{#if currentPage < totalPages}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- query-only href, relative to the current page -->
			<a href={href(currentPage + 1)} class="button button--secondary">Next</a>
		{:else}
			<span class="button button--secondary button--disabled" aria-disabled="true">Next</span>
		{/if}
	</div>
{/if}

<style>
	.pagination {
		justify-content: center;
		gap: calc(var(--spacing) * 4);
	}

	.pagination__info {
		color: var(--color-text-muted);
		align-self: center;
	}

	.button--disabled {
		opacity: 0.4;
		cursor: not-allowed;
		pointer-events: none;
	}
</style>
