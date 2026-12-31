<script lang="ts">
	import { CircleAlert, CircleCheck, Download, FolderOpen, Pencil, Save, Trash2, Upload, X } from 'lucide-static';
	import { onMount } from 'svelte';
	import Icon from './Icon.svelte';
	import { editor } from '../stores/editor.svelte';
	import { templates, type Template } from '../stores/templates.svelte';

	let name = $state('');
	let renaming = $state<string | null>(null);
	let renameValue = $state('');
	let fileInput: HTMLInputElement;
	let nameInput: HTMLInputElement;

	const taken = $derived(name.trim() ? templates.byName(name) : undefined);

	onMount(() => {
		templates.error = null;
		templates.notice = null;
		nameInput.focus();
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && !renaming) templates.open = false;
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});

	function save() {
		if (!name.trim()) return;
		if (taken && !confirm(`用当前设计替换模板“${taken.name}”吗？`)) return;
		if (templates.save(name)) name = '';
	}

	function overwrite(t: Template) {
		if (confirm(`用当前设计替换“${t.name}”吗？`)) templates.overwrite(t.id);
	}

	function remove(t: Template) {
		if (confirm(`删除模板“${t.name}”吗？`)) templates.remove(t.id);
	}

	function startRename(t: Template) {
		renaming = t.id;
		renameValue = t.name;
	}

	function finishRename(e?: Event) {
		e?.preventDefault();
		if (renaming && renameValue.trim()) templates.rename(renaming, renameValue);
		renaming = null;
	}

	function onFile(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (file) void templates.importFile(file);
	}

	const date = (ms: number) => (ms ? new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '');
	/** Size as edited: turned labels show their sides swapped. */
	const size = (t: Template) => {
		const [a, b] = [t.label.lengthMm, t.label.widthMm];
		const landscape = t.orientation === 'landscape';
		return `${landscape ? Math.max(a, b) : Math.min(a, b)} × ${landscape ? Math.min(a, b) : Math.max(a, b)} mm · ${t.orientation === 'portrait' ? '竖向' : '横向'}`;
	};
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="backdrop" onclick={(e) => e.target === e.currentTarget && (templates.open = false)}>
	<div class="card" role="dialog" aria-modal="true" aria-labelledby="templates-title">
		<div class="head">
			<h2 id="templates-title">模板</h2>
			<button class="btn sm icon ghost" onclick={() => (templates.open = false)} aria-label="关闭"><Icon svg={X} size={16} /></button>
		</div>

		<form class="save" onsubmit={(e) => (e.preventDefault(), save())}>
			<input class="input" bind:this={nameInput} bind:value={name} placeholder="输入模板名称，例如货架标签" maxlength="80" aria-label="模板名称" />
			<button class="btn primary" type="submit" disabled={!name.trim()} title="保存当前设计">
				<Icon svg={Save} size={15} /> {taken ? '替换' : '保存'}
			</button>
			<button
				class="btn"
				type="button"
				onclick={() => templates.exportFile(editor.design, name.trim())}
				disabled={!name.trim()}
				title={name.trim() ? '使用此名称导出当前设计' : '请先输入名称'}
			>
				<Icon svg={Download} size={15} /> 导出
			</button>
		</form>

		{#if templates.error}
			<div class="error" role="alert"><Icon svg={CircleAlert} size={15} /> {templates.error}</div>
		{:else if templates.notice}
			<div class="notice" role="status"><Icon svg={CircleCheck} size={15} /> {templates.notice}</div>
		{/if}

		{#if templates.list.length}
			<ul class="list">
				{#each templates.sorted as t (t.id)}
					<li>
						{#if renaming === t.id}
							<form class="rename" onsubmit={finishRename}>
								<input
									class="input"
									bind:value={renameValue}
									{@attach (node) => {
										node.focus();
										node.select();
									}}
									maxlength="80"
									aria-label="新名称"
									onblur={() => finishRename()}
									onkeydown={(e) => e.key === 'Escape' && (e.stopPropagation(), (renaming = null))}
								/>
							</form>
						{:else}
							<button class="open" onclick={() => templates.apply(t.id)} title="打开此模板">
								<b>{t.name}</b>
								<small>{size(t)} · {t.elements.length} 个元素 · {date(t.savedAt)}</small>
							</button>
						{/if}
						<div class="actions">
							<button class="btn sm icon ghost" onclick={() => templates.apply(t.id)} title="打开"><Icon svg={FolderOpen} size={15} /></button>
							<button class="btn sm icon ghost" onclick={() => overwrite(t)} title="用当前设计覆盖"><Icon svg={Save} size={15} /></button>
							<button class="btn sm icon ghost" onclick={() => startRename(t)} title="重命名"><Icon svg={Pencil} size={15} /></button>
							<button class="btn sm icon ghost" onclick={() => templates.exportFile(t, t.name)} title="导出文件"><Icon svg={Download} size={15} /></button>
							<button class="btn sm icon ghost danger" onclick={() => remove(t)} title="删除"><Icon svg={Trash2} size={15} /></button>
						</div>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="muted">暂无模板。设计标签后在上方命名并保存，之后可再次使用。</p>
		{/if}

		<div class="files">
			<button class="btn sm" onclick={() => fileInput.click()} title="导入本应用导出的模板文件"><Icon svg={Upload} size={14} /> 导入文件…</button>
			<button class="btn sm" onclick={() => templates.exportAll()} disabled={!templates.list.length} title={templates.list.length ? '将所有模板下载为一个文件' : '暂无模板可导出'}>
				<Icon svg={Download} size={14} /> 导出全部模板
			</button>
		</div>
		<input type="file" accept=".json,application/json" bind:this={fileInput} onchange={onFile} hidden />
		<p class="note">
			模板保存在当前浏览器中，可以导出文件备份或在其他设备上使用。打开模板会替换正在编辑的标签，可通过撤销恢复。
		</p>
	</div>
</div>

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 50;
		display: grid;
		place-items: center;
		padding: 16px;
		background: color-mix(in oklab, var(--bg), transparent 30%);
		backdrop-filter: blur(4px);
	}

	.card {
		width: min(520px, 100%);
		max-height: calc(100vh - 32px);
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 18px 18px 16px;
		border-radius: 16px;
		background: var(--panel);
		border: 1px solid var(--line);
		box-shadow: 0 24px 64px rgb(0 0 0 / 0.18);
	}

	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	h2 {
		margin: 0;
		font-size: 18px;
		letter-spacing: -0.01em;
	}

	.save {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	/* On narrow screens the buttons drop below the name instead of squeezing it. */
	.save .input {
		flex: 1 1 180px;
		min-width: 0;
	}

	.error,
	.notice {
		display: flex;
		gap: 8px;
		align-items: flex-start;
		padding: 8px 10px;
		border-radius: 8px;
		background: var(--err-soft);
		color: var(--err);
		font-size: 13px;
		line-height: 1.4;
	}

	.notice {
		background: var(--ok-soft);
		color: var(--ok);
	}

	.list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
		overflow-y: auto;
		min-height: 0;
	}

	li {
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 2px 4px 2px 0;
		border-radius: 9px;
	}

	li:hover {
		background: var(--panel-2);
	}

	.open {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 1px;
		padding: 7px 10px;
		border: 0;
		background: transparent;
		color: var(--text);
		text-align: left;
	}

	.open b,
	.open small {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.open small {
		color: var(--muted);
		font-size: 12px;
	}

	.rename {
		flex: 1;
		min-width: 0;
		padding: 4px 6px;
	}

	.rename .input {
		width: 100%;
	}

	.actions {
		display: flex;
		flex: none;
	}

	.danger:hover:not(:disabled) {
		color: var(--err);
	}

	.files {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
	}

	.muted,
	.note {
		margin: 0;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.45;
	}

	.note {
		font-size: 12px;
		color: var(--faint);
	}

	@media (max-width: 480px) {
		.actions .btn:nth-child(1) {
			display: none;
		}
	}
</style>
