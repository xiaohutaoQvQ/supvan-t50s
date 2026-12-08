<script lang="ts">
	import { Bluetooth, Check, ChevronDown, Copy, ExternalLink, Laptop, Smartphone, Tablet, Usb } from 'lucide-static';
	import Icon from './Icon.svelte';
	import { detectPlatform, type Platform } from '../platform';

	type Method = { label: string; icon: string; steps: string[]; bluefy?: boolean };
	type Guide = { id: 'desktop' | 'android' | 'ios'; title: string; icon: string; summary: string; intro?: string; methods: Method[] };

	const BLUEFY_URL = 'https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055';
	let copied = $state(false);

	async function copyLink() {
		try {
			await navigator.clipboard.writeText(location.href.split('?')[0]);
			copied = true;
			setTimeout(() => (copied = false), 2000);
		} catch {
			// Clipboard unavailable; the address bar still has the link.
		}
	}

	const PICK_PRINTER = '在列表中选择打印机（名称通常以 T0 开头）。';

	const GUIDES: Guide[] = [
		{
			id: 'desktop',
			title: 'Mac 或 Windows',
			icon: Laptop,
			summary: 'USB 或蓝牙',
			intro: '使用 Chrome 或 Edge，选择以下任一方式连接：',
			methods: [
				{
					label: '使用 USB 数据线',
					icon: Usb,
					steps: ['用数据线连接电脑并打开打印机。', '点击 USB，选择 SUPVAN 的 USB 设备。']
				},
				{
					label: '无线连接（蓝牙）',
					icon: Bluetooth,
					steps: [
						'开启电脑蓝牙和打印机，无需事先配对。',
						`点击连接蓝牙。${PICK_PRINTER}`
					]
				}
			]
		},
		{
			id: 'android',
			title: 'Android',
			icon: Smartphone,
			summary: '蓝牙',
			methods: [
				{
					label: '使用 Chrome 蓝牙连接',
					icon: Bluetooth,
					steps: ['在 Chrome 中打开此页面。', '打开手机蓝牙并开启打印机。', `点击连接蓝牙。${PICK_PRINTER}`]
				}
			]
		},
		{
			id: 'ios',
			title: 'iPhone or iPad',
			icon: Tablet,
			summary: '使用 Bluefy 蓝牙连接',
			methods: [
				{
					label: '使用 Bluefy 浏览器连接',
					icon: Bluetooth,
					steps: [
						'Safari 无法连接打印机，请安装免费的 Bluefy 浏览器。',
						'用 Bluefy 打开此页面，开启蓝牙和打印机。',
						`点击连接蓝牙。${PICK_PRINTER}`
					],
					bluefy: true
				}
			]
		}
	];

	const platform: Platform = detectPlatform();
	const mine = platform === 'ios' ? 'ios' : platform === 'android' ? 'android' : 'desktop';
	const current = GUIDES.find((g) => g.id === mine)!;
	const others = GUIDES.filter((g) => g.id !== mine);
	let showOthers = $state(false);
</script>

<div class="help">
	<div class="title">连接指南</div>
	{@render guide(current, true)}
	<button class="more" onclick={() => (showOthers = !showOthers)} aria-expanded={showOthers}>
		其他设备 <span class="chev" class:open={showOthers}><Icon svg={ChevronDown} size={14} /></span>
	</button>
	{#if showOthers}
		{#each others as g (g.id)}{@render guide(g, false)}{/each}
	{/if}
	<p class="note">打印机通常只能同时连接一台设备，请先关闭其他设备上的硕方打印应用。</p>
</div>

{#snippet guide(g: Guide, primary: boolean)}
	<div class="guide" class:primary>
		<div class="guide-head">
			<Icon svg={g.icon} size={16} />
			<span class="guide-title">{g.title}</span>
			<span class="via">{g.summary}</span>
		</div>
		{#if g.intro}<p class="intro">{g.intro}</p>{/if}
		{#each g.methods as m (m.label)}
			<div class="method">
				{#if g.methods.length > 1}
					<div class="method-head"><Icon svg={m.icon} size={13} /> {m.label}</div>
				{/if}
				<ol>
					{#each m.steps as step (step)}<li>{step}</li>{/each}
				</ol>
				{#if m.bluefy}
					<div class="actions">
						<a class="btn sm" href={BLUEFY_URL} target="_blank" rel="noreferrer"><Icon svg={ExternalLink} size={13} /> 获取 Bluefy</a>
						<button class="btn sm" onclick={copyLink}><Icon svg={copied ? Check : Copy} size={13} /> {copied ? '已复制' : '复制页面链接'}</button>
					</div>
				{/if}
			</div>
		{/each}
	</div>
{/snippet}

<style>
	.help {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 12px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: var(--panel-2);
	}

	.title {
		font-size: 12px;
		font-weight: 600;
		color: var(--muted);
	}

	.guide {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.guide + .guide {
		padding-top: 8px;
		border-top: 1px solid var(--line);
	}

	.guide-head {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.guide-title {
		font-weight: 600;
		font-size: 13px;
	}

	.via {
		margin-left: auto;
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 11px;
		color: var(--muted);
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 999px;
		padding: 1px 7px;
	}

	.primary .via {
		color: var(--accent);
		border-color: color-mix(in oklab, var(--accent), transparent 60%);
		background: var(--accent-soft);
	}

	ol {
		margin: 0;
		padding-left: 18px;
		display: flex;
		flex-direction: column;
		gap: 3px;
		font-size: 13px;
		color: var(--text);
	}

	.intro {
		margin: 0;
		font-size: 13px;
	}

	.method {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.method-head {
		display: flex;
		align-items: center;
		gap: 5px;
		font-size: 12px;
		font-weight: 600;
		color: var(--muted);
		margin-top: 2px;
	}

	.actions {
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
		padding-left: 18px;
	}

	.actions .btn {
		text-decoration: none;
		color: var(--text);
	}

	.more {
		align-self: flex-start;
		display: inline-flex;
		align-items: center;
		gap: 4px;
		border: 0;
		background: none;
		padding: 2px 0;
		font-size: 12px;
		color: var(--muted);
	}

	.more:hover {
		color: var(--text);
	}

	.chev {
		display: inline-flex;
		transition: transform 0.15s;
	}

	.chev.open {
		transform: rotate(180deg);
	}

	.note {
		margin: 0;
		font-size: 12px;
		color: var(--muted);
	}
</style>
