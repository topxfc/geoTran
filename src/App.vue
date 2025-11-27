<template>
  <n-config-provider>
    <div class="container">
      <div class="controls">
        <h2>图形变换实验室</h2>
        <p class="info">当前顶点数: {{ points.length }} | 中心点: ({{ center.x.toFixed(2) }}, {{ center.y.toFixed(2) }})</p>
        
        <n-space vertical>
          <n-button type="primary" @click="reset">重置 / 生成正九边形</n-button>
          
          <n-divider />
          
          <n-button @click="handleTranslate" block>
            1. 平移 (北150, 东230)
          </n-button>
          <div class="note">数学坐标: y+150, x+230</div>

          <n-button @click="handleScale" block>
            2. 缩放 (北1.5, 东0.8)
          </n-button>
          <div class="note">基于中心点: Y轴*1.5, X轴*0.8</div>

          <n-button @click="handleRotate" block>
            3. 旋转 (32°15′47″)
          </n-button>
          <div class="note">基于as中心点逆时针旋转</div>

          <n-button @click="handleReflect" block>
            4. 镜像 (斜率k=1)
          </n-button>
          <div class="note">基于过中心的直线</div>
          
          <n-divider />
          
          <n-collapse>
             <n-collapse-item title="查看当前坐标数据" name="1">
               <n-data-table :columns="columns" :data="tableData" size="small" :max-height="250"/>
             </n-collapse-item>
          </n-collapse>

        </n-space>
      </div>

      <div class="canvas-wrapper">
        <canvas ref="canvasRef" width="800" height="800"></canvas>
        <div class="overlay-text">Web Canvas 渲染 (Y轴向下)</div>
      </div>
    </div>
  </n-config-provider>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { NButton, NSpace, NDivider, NConfigProvider, NDataTable, NCollapse, NCollapseItem } from 'naive-ui';
import { 
  geneNonagon, translate, scale, rotate, reflect, 
  degToRad, type Point 
} from './utils/math';

// 新增：响应式视图缩放系数（默认0.2，比原来的0.3更小，可按需调整）
const viewScale = ref(0.2);

// --- 状态定义 ---
const canvasRef = ref<HTMLCanvasElement | null>(null);
const center = { x: 512.324, y: 478.639 }; // 题目给定的圆心
const sideLength = 1000;
const points = ref<Point[]>([]);

// --- 核心操作函数 ---

const reset = () => {
  // 1. 生成初始图形
  points.value = geneNonagon(center, sideLength);
  draw();
};

const handleTranslate = () => {
  // 向北150 (数学Y+150), 向东230 (数学X+230)
  points.value = points.value.map(p => translate(p, 230, 150));
  draw();
};

const handleScale = () => {
  // 北1.5 (Y scale), 东0.8 (X scale)
  points.value = points.value.map(p => scale(p, center, 0.8, 1.5));
  draw();
};

const handleRotate = () => {
  // 32°15′47″
  const rad = degToRad(32, 15, 47);
  points.value = points.value.map(p => rotate(p, center, rad));
  draw();
};

const handleReflect = () => {
  points.value = points.value.map(p => reflect(p, center));
  draw();
};

const drawGrid = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  ctx.strokeStyle = '#f0f0f0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 50) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
  for (let y = 0; y <= h; y += 50) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
  ctx.stroke();
};

// --- 绘图逻辑 (Computer Graphics Pipeline) ---
const draw = () => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. 清空画布
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 2. 绘制网格背景 (辅助线)
  drawGrid(ctx, canvas.width, canvas.height);

  // 3. 视图变换 (Mapping Math World to Screen World)
  // 我们的图形很大 (1000+)，且中心在 (500, 400)。
  // Canvas只有 800x800。为了看清，我们需要把整个世界缩小，并移到屏幕中间。
  // 另外：Math Y up -> Screen Y down。
  
  ctx.save(); // 保存当前状态
  
  // 移动画布原点到中心
  ctx.translate(canvas.width / 2, canvas.height / 2);
  // 翻转 Y 轴 (实现数学坐标系可视化)
  ctx.scale(1, -1); 
  // 整体缩小显示 (Scale down world to fit screen)
  // const viewScale = 0.3; 
  ctx.scale(viewScale.value, viewScale.value);
  // 抵消掉数据的偏移 (让图形中心大约在原点附近显示)
  ctx.translate(-center.x, -center.y);

  // 4. 绘制多边形
  ctx.beginPath();
  if (points.value.length > 0) {
    ctx.moveTo(points.value[0].x, points.value[0].y);
    points.value.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.closePath();
  }
  
  // 样式
  ctx.strokeStyle = '#18a058';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(24, 160, 88, 0.2)';
  ctx.fill();

  // 5. 绘制中心点
  ctx.beginPath();
  ctx.arc(center.x, center.y, 15, 0, Math.PI * 2);
  ctx.fillStyle = 'red';
  ctx.fill();

  // 6. 绘制对称轴 (仅用于示意镜像操作)
  // 直线 y - cy = x - cx
  ctx.beginPath();
  ctx.moveTo(center.x - 1000, center.y - 1000);
  ctx.lineTo(center.x + 1000, center.y + 1000);
  ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
  ctx.lineWidth = 2;
  ctx.setLineDash([20, 20]);
  ctx.stroke();

  ctx.restore(); // 恢复状态
};


// --- 表格数据生成 ---
const columns = [
  { title: 'Index', key: 'index' },
  { title: 'X', key: 'x' },
  { title: 'Y', key: 'y' }
];

const tableData = computed(() => {
  return points.value.map((p, i) => ({
    index: i + 1,
    x: p.x.toFixed(3),
    y: p.y.toFixed(3)
  }));
});

onMounted(() => {
  reset();
});
</script>

<style scoped>
.container {
  display: flex;
  height: 100vh;
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
}

.controls {
  width: 350px;
  padding: 20px;
  background: #fff;
  border-right: 1px solid #eee;
  overflow-y: auto;
  box-shadow: 2px 0 10px rgba(0,0,0,0.05);
}

.canvas-wrapper {
  flex: 1;
  background: #fafafa;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

canvas {
  background: white;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  border-radius: 4px;
}

.note {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
  margin-left: 4px;
}

.overlay-text {
  position: absolute;
  bottom: 20px;
  right: 20px;
  color: #aaa;
}

h2 { margin-top: 0; color: #333; }
.info { font-size: 12px; color: #888; margin-bottom: 20px; }
</style>