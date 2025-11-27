// src/utils/math.ts

// 角度转弧度
export const degToRad = (d: number, m: number, s: number) => {
    const rad = d + m / 60 + s / 3600;
    return (rad * Math.PI) / 180;
};

// 点接口（类似类或者模板）
export interface Point {
    x: number;
    y: number;
}

// 正九边形生成
export const geneNonagon = (center: Point, sideLength: number): Point[] => {
    const n = 9;
    const radius = sideLength / (2 * Math.sin(Math.PI / n)); //半径
    const points: Point[] = [];

    for (let i = 0; i < n; i++) {
        // 和AutoCAD一致 起始点在最下方 顺时针旋转
        const theta = (2 * Math.PI * i) / n - Math.PI / 2;
        points.push({
            x: center.x + radius * Math.cos(theta),
            y: center.y + radius * Math.sin(theta)
        })
    }
    return points;
}

// 平移
export const translate = (p: Point, dx: number, dy: number): Point => {
    return { x: p.x + dx, y: p.y + dy };
}

// 缩放
export const scale = (p: Point, center: Point, sX: number, sY: number): Point => {
    const zeroX = p.x - center.x;
    const zeroY = p.y - center.y;
    return {
        x: zeroX * sX + center.x,
        y: zeroY * sY + center.y
    };
}

// 旋转
export const rotate = (p: Point, center: Point, angRad: number): Point => {
    const zeroX = p.x - center.x;
    const zeroY = p.y - center.y;
    const cos = Math.cos(angRad);
    const sin = Math.sin(angRad);

    return {
        x: (zeroX * cos - zeroY * sin) + center.x,
        y: (zeroX * sin + zeroY * cos) + center.y
    };
};

// 镜像
export const reflect = (p: Point, center: Point): Point => {
    let zeroX = p.x - center.x;
    let zeroY = p.y - center.y;

    const temp = zeroX;
    zeroX = zeroY;
    zeroY = temp;

    return {
        x: zeroX + center.x,
        y: zeroY + center.y
    };
};
