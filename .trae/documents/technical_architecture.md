## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        UI["React SPA<br/>6个窗口页面"]
        Store["Zustand 状态管理"]
        Router["React Router 路由"]
    end

    subgraph "模拟数据层"
        MockAI["模拟 AI 服务<br/>面部聚类/角度识别/相似度"]
        MockFS["模拟文件系统<br/>EXIF解析/缩略图生成"]
        MockExport["模拟导出服务<br/>打包下载/缺失清单"]
    end

    subgraph "数据层"
        LocalStorage["LocalStorage<br/>病例数据/授权状态/分组结果"]
        IndexedDB["IndexedDB<br/>图片二进制/缩略图缓存"]
    end

    UI --> Store
    UI --> Router
    Store --> MockAI
    Store --> MockFS
    Store --> MockExport
    MockAI --> LocalStorage
    MockFS --> IndexedDB
    MockExport --> LocalStorage
```

## 2. 技术说明

- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 初始化工具：vite-init
- 后端：无（纯前端，模拟 AI 服务）
- 数据库：LocalStorage + IndexedDB（浏览器本地存储）
- 状态管理：Zustand
- 路由：React Router DOM v6

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 重定向到 /import |
| /import | 导入箱页面 |
| /group | 智能分组页面 |
| /verify | 病例核对页面 |
| /compare | 对比生成页面 |
| /sensitive | 敏感处理页面 |
| /export | 导出中心页面 |

## 4. API 定义

本产品为纯前端应用，AI 能力通过模拟服务实现：

```typescript
interface AIService {
  clusterByFace(images: ImageItem[]): Promise<FaceCluster[]>;
  detectAngle(image: ImageItem): Promise<AngleType>;
  computeSimilarity(img1: ImageItem, img2: ImageItem): Promise<number>;
  detectBlur(image: ImageItem): Promise<{ isBlurry: boolean; score: number }>;
  detectOcclusion(image: ImageItem): Promise<{ isOccluded: boolean; regions: Region[] }>;
}

type AngleType = 'front' | 'left' | 'right' | 'local' | 'unknown';

interface FaceCluster {
  id: string;
  representativeImage: string;
  imageIds: string[];
  confidence: number;
}

interface ImageItem {
  id: string;
  name: string;
  dataUrl: string;
  thumbnailUrl: string;
  exifDate?: string;
  exifDevice?: string;
  fileSize: number;
  width: number;
  height: number;
  angle?: AngleType;
  blurScore?: number;
  groupId?: string;
  clientId?: string;
  projectName?: string;
  isPreOp?: boolean;
  sensitiveRegions?: SensitiveRegion[];
  authStatus?: AuthStatus;
}

type AuthStatus = 'authorized' | 'unauthorized' | 'restricted';

interface SensitiveRegion {
  id: string;
  type: 'eye' | 'tattoo' | 'background' | 'other';
  x: number;
  y: number;
  width: number;
  height: number;
  maskStyle: 'mosaic' | 'blur' | 'solid';
}

interface ClientGroup {
  id: string;
  clientName: string;
  projectName: string;
  doctorName?: string;
  dateRange: [string, string];
  preOpImages: string[];
  postOpImages: string[];
  pendingImages: string[];
}

interface ComparePair {
  id: string;
  preOpImageId: string;
  postOpImageId: string;
  layout: 'side-by-side' | 'top-bottom' | 'overlay';
  angle?: AngleType;
}

interface MissingItem {
  clientId: string;
  clientName: string;
  projectName: string;
  missingType: 'no-post-op' | 'no-front' | 'no-local' | 'no-pre-op';
  priority: 'high' | 'medium' | 'low';
  note?: string;
}
```

## 5. 服务端架构

不适用（纯前端应用）

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "ImageItem" {
        string id PK
        string name
        string groupId FK
        string clientId FK
        string exifDate
        string angle
        number blurScore
        boolean isPreOp
        string authStatus
    }

    "ClientGroup" {
        string id PK
        string clientName
        string projectName
        string doctorName
    }

    "SensitiveRegion" {
        string id PK
        string imageId FK
        string type
        number x
        number y
        number width
        number height
        string maskStyle
    }

    "ComparePair" {
        string id PK
        string preOpImageId FK
        string postOpImageId FK
        string layout
    }

    "MissingItem" {
        string id PK
        string clientId FK
        string missingType
        string priority
    }

    "ImageItem" ||--o{ "SensitiveRegion" : "has"
    "ImageItem" }o--|| "ClientGroup" : "belongs to"
    "ImageItem" ||--o{ "ComparePair" : "used in"
    "ClientGroup" ||--o{ "MissingItem" : "has"
```

### 6.2 数据定义

使用 Zustand + LocalStorage 持久化，IndexedDB 存储图片二进制数据。无需 SQL DDL。
