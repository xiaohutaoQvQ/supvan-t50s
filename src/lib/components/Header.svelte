<script lang="ts">
	import { Battery, BatteryFull, BatteryLow, BatteryMedium, BatteryCharging, Bluetooth, CircleAlert, FolderOpen, Loader, Tag, Unplug, TriangleAlert, Usb, X, Zap } from 'lucide-static';
	import Icon from './Icon.svelte';
	import { printer } from '../stores/printer.svelte';
	import { mode } from '../stores/mode.svelte';
	import { templates } from '../stores/templates.svelte';
	import { detectPlatform } from '../platform';

	const platform = detectPlatform();
	/** What to do when this browser can't reach printers at all. */
	const unsupportedHint =
		platform === 'ios'
			? 'Safari 不支持连接打印机，请在 Bluefy 浏览器中打开此页面。'
			: platform === 'android'
				? '当前浏览器无法连接打印机，请使用 Chrome。'
				: '当前浏览器无法连接打印机，请使用 Chrome 或 Edge。';

	const batteryIcon = $derived.by(() => {
		const l = printer.status?.batteryLevel ?? 0;
		return l >= 4 ? BatteryFull : l >= 2 ? BatteryMedium : l >= 1 ? BatteryLow : Battery;
	});

	const statusTone = $derived.by(() => {
		if (printer.state === 'printing') return 'warn';
		if (printer.status?.errors.length) return 'err';
		if (printer.status?.warnings.length) return 'warn';
		return 'ok';
	});
</script>

<header>
	<div class="brand">
		<div class="logo"><Icon svg={Tag} size={18} /></div>
		<div>
			<div class="name">标签打印工作室</div>
			<div class="sub">硕方标签设计与打印</div>
		</div>
	</div>

	<div class="conn">
		<button class="btn sm" onclick={() => (templates.open = true)} title="保存设计或打开模板"><Icon svg={FolderOpen} size={14} /> 模板</button>
		<button class="btn sm" onclick={() => mode.choose('quick')} title="切换到快速标签"><Icon svg={Zap} size={14} /> 快速标签</button>
		{#if !printer.supported && !printer.bluetoothSupported}
			<span class="pill err unsupported" title="请使用 Chrome 或 Edge；iPhone/iPad 请使用 Bluefy">
				<Icon svg={TriangleAlert} size={14} /> {unsupportedHint}
			</span>
		{:else if printer.state === 'connecting'}
			<span class="pill"><span class="spin"><Icon svg={Loader} size={14} /></span> 连接中…</span>
		{:else if printer.connected && printer.model}
			<span class="pill {statusTone}">
				<span class="dot"></span>
				{printer.model.name}
				{#if printer.state === 'printing'}· 打印中{:else if printer.status?.errors.length}· {printer.status.errors[0]}{/if}
			</span>
			{#if printer.status?.charging}
				<span class="pill" title="USB 充电中"><Icon svg={BatteryCharging} size={14} /> 充电中</span>
			{:else if printer.status?.batteryVolts}
				<span class="pill" title="电池电压 {printer.status.batteryVolts.toFixed(2)} V"><Icon svg={batteryIcon} size={14} /> {Math.round(((printer.status.batteryLevel ?? 0) / 4) * 100)}%</span>
			{/if}
			<button class="btn ghost sm" onclick={() => printer.disconnect()} title="断开打印机">
				<Icon svg={Unplug} size={15} /> 断开连接
			</button>
		{:else}
			{#if printer.bluetoothSupported}
				<button class="btn primary" onclick={() => printer.connectBluetooth()} title={printer.bleSupported ? '通过蓝牙连接 T50/T80 打印机' : '通过蓝牙连接已配对的 T50/T80 打印机'}>
					<Icon svg={Bluetooth} size={16} /> 连接蓝牙
				</button>
			{/if}
			{#if printer.supported}
				<button class="btn" class:primary={!printer.bluetoothSupported} onclick={() => printer.connect()} title="通过 USB 连接打印机">
					<Icon svg={Usb} size={16} /> USB
				</button>
			{/if}
		{/if}
	</div>
</header>

{#if printer.error && !printer.connected}
	<div class="banner" role="alert">
		<Icon svg={CircleAlert} size={16} />
		<div class="banner-text">
			<div>{printer.error}</div>
			{#if printer.errorDetail}<div class="detail">详情： {printer.errorDetail}</div>{/if}
		</div>
		<button class="btn sm icon ghost" onclick={() => printer.setError(null)} aria-label="关闭"><Icon svg={X} size={14} /></button>
	</div>
{/if}

<style>
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 10px 16px;
		background: var(--panel);
		border-bottom: 1px solid var(--line);
		min-height: 58px;
		flex-wrap: wrap;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.logo {
		width: 34px;
		height: 34px;
		border-radius: 9px;
		background: var(--accent);
		color: var(--accent-ink);
		display: grid;
		place-items: center;
	}

	.name {
		font-weight: 700;
		letter-spacing: -0.01em;
	}

	.sub {
		font-size: 12px;
		color: var(--muted);
	}

	.conn {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	.unsupported {
		height: auto;
		min-height: 24px;
		padding: 4px 10px;
		white-space: normal;
		line-height: 1.35;
	}

	.banner {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		padding: 10px 16px;
		background: var(--err-soft);
		color: var(--err);
		border-bottom: 1px solid color-mix(in oklab, var(--err), transparent 75%);
		font-size: 13px;
		line-height: 1.45;
	}

	.banner > :global(.icon) {
		margin-top: 1px;
	}

	.banner-text {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.detail {
		margin-top: 2px;
		font-size: 12px;
		opacity: 0.75;
	}

	.banner .btn {
		color: inherit;
		margin: -4px -6px -4px 0;
	}

	.spin {
		display: inline-flex;
		animation: spin 1s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (max-width: 640px) {
		.sub {
			display: none;
		}
	}
</style>
