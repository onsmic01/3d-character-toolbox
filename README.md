# 3d人物编辑工具箱

在同一个窗口里切换男女去光基础体，试穿装备，检查身体遮挡，并导出当前搭配。角色资源和编辑器独立维护，主游戏无需改动。

![工具箱预览](docs/编辑器.png)

## 直接打开

下载仓库的 ZIP 并解压，在支持 WebGL 的 Chrome 或 Edge 中打开 [3d人物编辑工具箱.html](3d人物编辑工具箱.html)。也可只复制这一份 HTML。无需启动服务器，模型、图片和程序均已内嵌。GitHub 在线代码页只展示源码。

1. 右侧「角色」选择「基础体型」或「冒险者」。默认展示男性基础体，点击「女性」即可在同一视角下对比。切换会保留通用装备穿戴、染色、体型比例和分区状态。冒险者预设穿戴七件样例，剑与盾在左侧可选。界面下方显示当前可见三角面数。
2. 点击左侧卡片穿戴，点卡片角标卸下。同槽位互相替换。选中装备后，在右侧调整位移、旋转、缩放、颜色和自动隐藏的身体区域。要拖动坐标轴，先点「移动」「旋转」或「缩放」。
3. 「导入装备」或将静态 GLB 拖入窗口。按角色原坐标制作的衣服选择「保留原始坐标和比例」。独立道具可以先自动居中，再手调位置。支持单个不超过 64 MB、贴图内嵌的静态 GLB，暂不解析 FBX、压缩网格、骨架和动画。
4. 「身体分区」控制手动隐藏。装备要求隐藏的区域优先，卸下后恢复手动状态。视口支持材质、白模、线框、分区着色、四向查看、旋转、平移、缩放与 PNG 截图。
5. 「保存工程」下载 .toolbox.json，包含导入的 GLB、穿搭与变换。继续编辑时点「打开工程」。工程文件留在本机，关闭前记得保存。只有已经注册进仓库的装备会随新版工具箱分发。
6. 「导出 GLB」输出当前可见角色和装备，保留材质，不带网格地面、参考线或界面。单件导出使用角色原始空间，便于按原坐标重新装配。导出的 GLB 用于静态预览，后续绑定请从 Blender 主文件开始。

## 银雾女版 · R04

打开工具箱，在右侧「角色 → 试装方案」点击「银雾」。工具箱会切换到女版，装上头模、前发和后发。沿用当前服装，已有的整套发型会自动卸下。需要从干净的站姿开始时，先点「基础体型」。

- 在左侧装备库分别卸下「银雾 · 前发」和「银雾 · 后发」可查看修复的头皮。换成整套「发型」会卸下前后发，保留头模。
- 戴上头模时，颈部、躯干、四肢和短裤边缘自动改用与面部匹配的 2K 贴图。基础体染色和银雾头模染色作用于同一套肤色。卸下头模可恢复原版。切换男性会卸下女版专用部件。
- [全身预览](docs/银雾工具箱.png) · [带发近景](docs/银雾试戴.png) · [卸发近景](docs/银雾头模.png) · [模型和贴图](assets/equipment/silver-mist)
- [Blender 源文件](assets/equipment/silver-mist/SilverMist.blend) 与 [全身 GLB](assets/equipment/silver-mist/OnBody.glb) 均包含独立的头、前发、后发、身体和短裤。头颈使用女版 14 点接口。当前为静态资产，未绑定骨骼和发丝物理。

## 男女角色 · R03

男版原高 1 米。女版在 R02 基础上只调整腿长，身高改为 0.958 米。两版共用地面与镜头。[女版调整前后对比](docs/女性腿长调整.png) 左侧为 R02，右侧为 R03。内置样例已调整。旧工程导入的原位服装仍保留其网格坐标，需按新体型校准。

![同光照下的基础体](docs/男女基础体.png)

[面部近景](docs/面部近景.png) · [男版目录](assets/characters/male-r01) · [女版目录](assets/characters/female-r01) · [女性模型说明](assets/characters/female-r01/说明.md)

单独打开角色目录中的 Adventurer.blend 继续编辑。两套模型共享部位名称，各自使用独立的颈口表和 UV。导入旧工程会沿用原有的体型比例和染色参数。对比原始去光效果时请把「基础体染色」设为纯白。

## 文件位置

| 用途 | 文件 |
| --- | --- |
| 前期设计、Tripo 到游戏集成 | [人物制作流程](docs/人物制作流程.md) |
| 男女各四个独立视图 | [参考图](docs/reference) |
| 换头、分区、绑定前检查 | [R01 修复说明](assets/characters/male-r01/说明.md) |
| 男版建模母版 | [Adventurer.blend](assets/characters/male-r01/Adventurer.blend) |
| 男版交换模型 | [FBX](assets/characters/male-r01/Adventurer.fbx) · [GLB](assets/characters/male-r01/Adventurer.glb) |
| 男版静态分区模型 | [Adventurer_Zones.glb](assets/characters/male-r01/Adventurer_Zones.glb) |
| 女版建模母版及交换模型 | [Blend](assets/characters/female-r01/Adventurer.blend) · [FBX](assets/characters/female-r01/Adventurer.fbx) · [GLB](assets/characters/female-r01/Adventurer.glb) · [分区模型](assets/characters/female-r01/Adventurer_Zones.glb) |
| 后续新增装备 | [装备入库说明](assets/equipment/README.md) |

## 开发与验证

使用 Node.js 20 或更新版本。根目录执行以下命令。

~~~sh
npm install
npm run build
npm test
~~~

测试默认使用 Windows 常见路径下的 Chrome。其他环境用 CHROME_PATH 指定浏览器程序。测试会打开本地 HTML、检验身体遮挡、装备变换、单件导出和回导、工程保存恢复、组合导出及可见性。改动源文件或资产之后要重新构建，并将新 HTML 一起提交。

src/main.js 管理界面与项目状态。src/gear.js 定义部位、定位点和九个程序化试装样例。assets/equipment/catalog.json 保存登记的外部装备。模型采用米，编辑器使用 Y 轴向上、角色面向 +Z。以角色自身区分左右。身体比例调整是整体缩放，基础体染色也会影响五官和内搭。

当前为未绑定的静态试装版本。贴身衣物和手持物仅供验证布局，局部可能穿插。没有自动蒙皮、实时布料或动作变形。男女角色都可以试装。旧版男性工程会使用新的去光材质。导入的外部装备需按不同体型校准。

第三方依赖的许可见 [Three.js](licenses/three.txt) 和 [Lucide](licenses/lucide.txt)。
