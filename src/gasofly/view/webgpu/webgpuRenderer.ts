/**
 * Простой WebGPU-рендерер для отрисовки плоских фигур (прямоугольник, круг, линия).
 * Без бликов/градиентов — только заливка сплошным цветом.
 */

export type Color = { r: number; g: number; b: number; a: number };

/** Палитра игры: максимально простые цвета. */
export const COLORS = {
	lightBlue: { r: 0.6, g: 0.85, b: 1, a: 1 }, // фон
	green: { r: 0.1, g: 0.7, b: 0.2, a: 1 }, // шар
	brown: { r: 0.55, g: 0.35, b: 0.2, a: 1 }, // стена
	blue: { r: 0.2, g: 0.4, b: 0.9, a: 1 }, // куб
	rope: { r: 0.6, g: 0.5, b: 0.4, a: 1 }, // верёвка
	marker: { r: 0.2, g: 0.2, b: 0.2, a: 1 }, // маркер
	header: { r: 0.2, g: 0.2, b: 0.2, a: 1 }, // панель UI
	vectorControl: { r: 0.9, g: 0.9, b: 0.9, a: 0.5 }, // круг управления
	vectorIndicator: { r: 0.9, g: 0.2, b: 0.2, a: 1 }, // индикатор вектора
	tapControl: { r: 0.95, g: 0.6, b: 0.2, a: 1 }, // кнопка catch
} as const;

/**
 * Общее состояние камеры сцены — шарится между всеми WebGPU-рендерерами,
 * чтобы преобразование мировых координат в экранные было единым.
 */
export const sceneCamera = { x: 0, y: 0, zoom: 1 };

type Shape =
	| {
			type: 'rect';
			x: number;
			y: number;
			width: number;
			height: number;
			angle: number;
			color: Color;
			screen?: boolean;
	  }
	| { type: 'circle'; x: number; y: number; radius: number; color: Color; screen?: boolean }
	| {
			type: 'line';
			x1: number;
			y1: number;
			x2: number;
			y2: number;
			width: number;
			color: Color;
			screen?: boolean;
	  };

const VERTEX_SHADER = /* wgsl */ `
struct VertexInput {
	@location(0) position: vec2<f32>,
	@location(1) color: vec4<f32>,
};

struct VertexOutput {
	@builtin(position) position: vec4<f32>,
	@location(0) color: vec4<f32>,
};

@vertex
fn main(input: VertexInput) -> VertexOutput {
	var out: VertexOutput;
	out.position = vec4<f32>(input.position, 0.0, 1.0);
	out.color = input.color;
	return out;
}
`;

const FRAGMENT_SHADER = /* wgsl */ `
struct VertexOutput {
	@builtin(position) position: vec4<f32>,
	@location(0) color: vec4<f32>,
};

@fragment
fn main(input: VertexOutput) -> @location(0) vec4<f32> {
	return input.color;
}
`;

/** Число floats на 1 вершину = 2 (позиция) + 4 (цвет) = 6. */
const VERTEX_STRIDE = 6;

export class WebGPURenderer {
	device: GPUDevice | null = null;
	readonly canvas: HTMLCanvasElement;
	private context: GPUCanvasContext | null = null;
	private pipeline: GPURenderPipeline | null = null;
	private initPromise: Promise<void> | null = null;
	private pendingFlush = false;
	private background: Color = COLORS.lightBlue;
	private shapes: Shape[] = [];

	constructor(host: HTMLElement) {
		// Если передан не canvas — создаём собственный канвас и вкладываем в host
		this.canvas = host instanceof HTMLCanvasElement ? host : document.createElement('canvas');
		if (!(host instanceof HTMLCanvasElement)) {
			host.appendChild(this.canvas);
		}
		// Размер по умолчанию, если канвас ещё не настроен
		if (this.canvas.width <= 0) this.canvas.width = 800;
		if (this.canvas.height <= 0) this.canvas.height = 600;
		// Запускаем инициализацию сразу, чтобы flush() был синхронным
		this.init();
	}

	/** Устанавливает цвет фона (очистки). */
	setBackground(color: Color): void {
		this.background = color;
	}

	/** Очищает список фигур для следующего кадра. */
	clear(): void {
		this.shapes = [];
	}

	drawRect(
		x: number,
		y: number,
		width: number,
		height: number,
		color: Color,
		angle = 0,
		screen = false
	): void {
		this.shapes.push({ type: 'rect', x, y, width, height, angle, color, screen });
	}

	drawCircle(x: number, y: number, radius: number, color: Color, screen = false): void {
		this.shapes.push({ type: 'circle', x, y, radius, color, screen });
	}

	drawLine(
		x1: number,
		y1: number,
		x2: number,
		y2: number,
		color: Color,
		width = 4,
		screen = false
	): void {
		this.shapes.push({ type: 'line', x1, y1, x2, y2, width, color, screen });
	}

	private init(): Promise<void> {
		if (this.device) return Promise.resolve();
		if (!this.initPromise) this.initPromise = this.initInternal();
		return this.initPromise;
	}

	private async initInternal(): Promise<void> {
		if (!navigator.gpu) throw new Error('WebGPU is not supported');
		const adapter = await navigator.gpu.requestAdapter();
		if (!adapter) throw new Error('No WebGPU adapter found');
		const device = await adapter.requestDevice();
		this.device = device;
		const context = this.canvas.getContext('webgpu');
		if (!context) throw new Error('Cannot get WebGPU context');
		const format = navigator.gpu.getPreferredCanvasFormat();
		context.configure({ device, format });
		this.context = context;
		this.pipeline = device.createRenderPipeline({
			layout: 'auto',
			vertex: {
				module: device.createShaderModule({ code: VERTEX_SHADER }),
				entryPoint: 'main',
				buffers: [
					{
						arrayStride: VERTEX_STRIDE * 4,
						attributes: [
							{ shaderLocation: 0, offset: 0, format: 'float32x2' },
							{ shaderLocation: 1, offset: 8, format: 'float32x4' },
						],
					},
				],
			},
			fragment: {
				module: device.createShaderModule({ code: FRAGMENT_SHADER }),
				entryPoint: 'main',
				targets: [{ format }],
			},
			primitive: { topology: 'triangle-list' },
		});
		// Если был запрошен flush до инициализации — выполняем его сейчас
		if (this.pendingFlush) {
			this.pendingFlush = false;
			this.flush();
		}
	}

	/** Собирает вершины всех фигур в один Float32Array (interleaved pos+color). */
	private buildVertices(): Float32Array {
		const verts: number[] = [];
		const w = this.canvas.width;
		const h = this.canvas.height;
		const pushVertex = (x: number, y: number, color: Color, screen = false) => {
			// Экранные фигуры (UI) не трансформируются камерой, мировые — трансформируются
			const sx = screen ? x : (x - sceneCamera.x) * sceneCamera.zoom + w / 2;
			const sy = screen ? y : (y - sceneCamera.y) * sceneCamera.zoom + h / 2;
			// Перевод пиксельных координат канваса в NDC
			const nx = (sx / w) * 2 - 1;
			const ny = 1 - (sy / h) * 2;
			verts.push(nx, ny, color.r, color.g, color.b, color.a);
		};

		for (const shape of this.shapes) {
			if (shape.type === 'rect') {
				const { x, y, width, height, angle, color } = shape;
				const cos = Math.cos(angle);
				const sin = Math.sin(angle);
				const hw = width / 2;
				const hh = height / 2;
				// Углы прямоугольника относительно центра, затем поворот
				const corners = [
					[-hw, -hh],
					[hw, -hh],
					[hw, hh],
					[-hw, hh],
				].map(([cx, cy]) => [x + cx * cos - cy * sin, y + cx * sin + cy * cos]);
				// Два треугольника: (0,1,2) и (0,2,3)
				pushVertex(corners[0][0], corners[0][1], color, shape.screen);
				pushVertex(corners[1][0], corners[1][1], color, shape.screen);
				pushVertex(corners[2][0], corners[2][1], color, shape.screen);
				pushVertex(corners[0][0], corners[0][1], color, shape.screen);
				pushVertex(corners[2][0], corners[2][1], color, shape.screen);
				pushVertex(corners[3][0], corners[3][1], color, shape.screen);
			} else if (shape.type === 'circle') {
				const { x, y, radius, color } = shape;
				const segments = 32;
				for (let i = 0; i < segments; i++) {
					const a0 = (i / segments) * Math.PI * 2;
					const a1 = ((i + 1) / segments) * Math.PI * 2;
					pushVertex(x, y, color, shape.screen);
					pushVertex(
						x + Math.cos(a0) * radius,
						y + Math.sin(a0) * radius,
						color,
						shape.screen
					);
					pushVertex(
						x + Math.cos(a1) * radius,
						y + Math.sin(a1) * radius,
						color,
						shape.screen
					);
				}
			} else {
				const { x1, y1, x2, y2, width, color } = shape;
				const dx = x2 - x1;
				const dy = y2 - y1;
				const len = Math.sqrt(dx * dx + dy * dy) || 1;
				const nx = (-dy / len) * (width / 2);
				const ny = (dx / len) * (width / 2);
				const p1 = [x1 + nx, y1 + ny];
				const p2 = [x2 + nx, y2 + ny];
				const p3 = [x2 - nx, y2 - ny];
				const p4 = [x1 - nx, y1 - ny];
				pushVertex(p1[0], p1[1], color, shape.screen);
				pushVertex(p2[0], p2[1], color, shape.screen);
				pushVertex(p3[0], p3[1], color, shape.screen);
				pushVertex(p1[0], p1[1], color, shape.screen);
				pushVertex(p3[0], p3[1], color, shape.screen);
				pushVertex(p4[0], p4[1], color, shape.screen);
			}
		}

		return new Float32Array(verts);
	}

	/** Отрисовывает накопленные фигуры и отправляет кадр. */
	flush(): void {
		if (!this.device || !this.context || !this.pipeline) {
			// Инициализация ещё не завершена — отрисуем после неё
			this.pendingFlush = true;
			return;
		}

		const vertices = this.buildVertices();

		const encoder = this.device.createCommandEncoder();
		const pass = encoder.beginRenderPass({
			colorAttachments: [
				{
					view: this.context.getCurrentTexture().createView(),
					clearValue: this.background,
					loadOp: 'clear',
					storeOp: 'store',
				},
			],
		});
		pass.setPipeline(this.pipeline);
		if (vertices.length > 0) {
			const buffer = this.device.createBuffer({
				size: vertices.byteLength,
				usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
			});
			this.device.queue.writeBuffer(buffer, 0, vertices);
			pass.setVertexBuffer(0, buffer);
			pass.draw(vertices.length / VERTEX_STRIDE);
		}
		pass.end();
		this.device.queue.submit([encoder.finish()]);

		this.shapes = [];
	}
}

/**
 * Общий рендерер сцены — один канвас, куда рисуют все webgpu-компоненты.
 * Камера и фон сцены тоже общие.
 */
export const sceneRenderer = new WebGPURenderer(document.createElement('canvas'));
sceneRenderer.canvas.width = 800;
sceneRenderer.canvas.height = 600;
