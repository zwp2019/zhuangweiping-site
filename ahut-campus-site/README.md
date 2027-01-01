# 重返安工大 · 秀山漫游

使用支持 WebGL 2 的浏览器进入 [重返安工大](https://zhuangweiping.cn/ahut-campus/)。网页版按需加载角色、天空和贴图资源。

游戏从午后 14:32 的秀山校区东南门外开始。沿题名石右边的车道按住 W 进入校园。可以直接去六食堂西侧、往八食堂方向的西篮球场，沿慧中路骑到西田径场，或去振华图书馆前看日落。学生会在路上步行、骑车，在操场跑步，在教室自习。没有任务顺序和时间限制。

## 操作

- WASD 或方向键移动，Shift 加速。拖动画面环顾，滚轮调节镜头距离。触屏用左侧摇杆移动，右侧拖动视角。
- B 上下车。W 蹬车，松开滑行，A 和 D 转向，按住 S 或 ↓ 先刹停再低速倒车，触屏把摇杆向后拉。空格只刹车。遇到台阶按 B 下车步行。下车后可以在别处重新取车。天黑自动开车灯。
- T 或点右上角时钟调整时间和天气。可选清晨、正午、日落、夜晚，也可以拖动滑块。默认约 24 分钟过一天，可固定或调整流速。
- M 或点击小地图打开校园地图。可点校内空地或地名传送，点宿舍编号到楼前。F 俯瞰或落地，俯瞰时用滚轮或上下拖动调节高度。
- C 轮换三名主角，V 切换第一和第三人称。步行靠近 K1 或六食堂入口，按 E 进出。数理楼入口按 E 进楼梯间，沿左侧上楼，在每个平台绕过扶手，换到另一侧继续走。四楼平台按 E 进教室。也可在楼前或楼梯间按 R 直达四楼。教室内按 R 返回楼梯间，按 E 直接出楼。
- Esc 暂停、查看操作、切换全屏或回校门。刷新页面会重置场景。
- K1 进门后沿中间过道走，可从花贴玻璃门右侧走上晾衣阳台。

## 宿舍区

按本地地图数据标注 28 栋宿舍。A、B、C、D、E、F、G1–G4、H1–H3、J1–J3、K1–K3、L1–L2、M1–M2、N1–N2 和 6、7、8 号楼均有标记。按 M 查看全图，暖黄色文字为宿舍编号，可直接点击。按 F 俯瞰宿舍组团，步行时可以看门牌、楼侧楼号和左下角小地图。仅 K1 提供室内场景。编号来自公开地图，未逐栋现场核实，外墙标识、入口位置、楼间小路按可玩性设计。

[东南门实机画面](./游戏预览.jpg) · [G1 楼前](./G1楼前.jpg) · [K 区俯瞰](./K区俯瞰.jpg) · [校园地图](./校园地图.jpg)

## 地图和范围

室外坐标以东经 118.548°、北纬 31.676° 为原点，向东为 +X，向南为 +Z。经纬度分别按当地每度约 94,820 米、110,880 米投影，1 个水平单位对应 1 米。校界包围盒约 1,573 × 1,014 米。地图保留公开数据中的 115 个建筑轮廓（包括同一建筑的多个部分）、111 个道路和步行区域要素。室外通行判定以一米网格为基础，另补了湖面、桥梁和树木等要素。

地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。[校区边界](https://www.openstreetmap.org/way/376384805)和[本地派生数据库](src/geo.json)按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。可用 [OSM API 地图导出](https://api.openstreetmap.org/api/0.6/map.json?bbox=118.539,31.669,118.559,31.682) 保存 JSON 后执行 `python3 tools/osm.py 地图文件.json` 重新生成。更新后请复核坐标与地图版本。

数理楼入口参考公开地图的“微电子与数理学院”地点标记，所在建筑组标为“电气楼”。K1 四人寝和可走入的晾衣阳台、数理楼四楼教室、楼梯间和六食堂均可进入。宿舍室内参考实拍，寝室和阳台无洗浴区。尺寸和照片未覆盖的部分按画面比例估建。楼高、湖岸、桥宽、树木、球场划线、建筑入口和室内布置均有估算。模型未做测绘或摄影测量校准，不能视为全校精确的 1:1 复刻。

## 视频参考

按片段对照建筑轮廓、空间关系和街景细节。游戏里未嵌入视频或原声。

- [第一段航拍](https://www.bilibili.com/video/BV18t411t7LV/?t=14) 的 00:14–00:25 可见图书馆、湖面、小桥和连廊，00:32 与 00:49 可见蓝色弧顶，01:02–01:10 对照运动场配色，01:18–01:27 对照宿舍屋顶与阳台。
- [第二段航拍](https://www.bilibili.com/video/BV1hP411572v/?t=30) 的 00:30–00:35 用于对照东区阶梯教室、铺装广场和连廊，00:43–00:57 对照体育馆与看台，01:11 对照湖岸曲线。
- [环校实拍](https://www.bilibili.com/video/BV1b54y1o7Ba/?t=278) 补充了地面街景。[00:14–00:32 的入口](https://www.bilibili.com/video/BV1b54y1o7Ba/?t=14)可见题名石、门岗、分流线、护栏和减速带，开场保留可通行的右侧车道。01:49 可见教学楼连续窗带和屋顶挑檐。02:13 可见砖墙，04:38 对照沥青路面、树荫和树干刷白高度，06:15、08:32 和 10:46 对照路边停车、车棚和路缘。04:33 的矮篱、06:07 的行道树、08:53 的蓝色道旗和 12:03 的路侧树荫也用于调整场景。

## 照片和素材

- 题名石参照[安徽工业大学本科招生网校园风光](https://zs.ahut.edu.cn/index/xyfg/2.htm)的学校大门照片。金字采用 [Ma Shan Zheng](https://fonts.google.com/specimen/Ma+Shan+Zheng) 六字子集模拟题字，附 [SIL OFL 1.1](assets/MaShanZheng-OFL.txt)。入口的植栽、门卫室、道旗和题字均为近似建模。
- 行道树树皮使用 Poly Haven 的 [Japanese Camphor Bark](https://polyhaven.com/a/japanese_camphor_bark) CC0 贴图。树冠、分枝、绿篱及花坛按程序生成，未做逐棵定位。

- [校友总会校园风光](https://xyh.ahut.edu.cn/xyz/xyfg/1.htm)中的振华图书馆正面和远景用于对照蓝色中庭、五排窗、屋顶格栅、题名石和台阶花坛。台阶数量、石头尺寸和具体绿化按画面比例估算。
- 宿舍风格参考[学校发布的 M、N 组团俯拍](https://www.ahut.edu.cn/info/1002/20723.htm)和[学生公寓近景](https://www.ahjzu.edu.cn/jsxh/2023/0927/c12763a221952/page.htm)。K1、六食堂、数理楼的正面细节缺少可核实的近照，当前按地图轮廓和同区建筑风格估建。楼牌、停车位置、门窗样式、室内陈设均为设计示意。
- 西田径场看台配色和后方体育馆红灰外墙参考[学校毕业典礼照片](https://www.ahut.edu.cn/info/1002/28486.htm)。体育馆的位置、体量和栏杆为估计值。
- 人物使用 Grab3D 的六个 CC0 模型，经过精简和动画适配。三名主角单独保留较高精度，路人使用精简版。[Hoodie Teen](https://grab3d.com/models/characters/hoodie-teen/)、[Teen Girl](https://grab3d.com/models/characters/teen-girl/)、[Teen Character](https://grab3d.com/models/characters/teen-character/)、[Woman in Sweater](https://grab3d.com/models/characters/woman-in-sweater/)、[Female Athlete](https://grab3d.com/models/characters/female-athlete/)、[Man in T-Shirt](https://grab3d.com/models/characters/man-in-t-shirt/)。
- 天空、建筑与地表使用 [Poly Haven 的 CC0 素材](https://polyhaven.com/license)，包括 [Kloofendal 38d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky)、[Grass Ground](https://polyhaven.com/a/grass_ground)、[Asphalt 02](https://polyhaven.com/a/asphalt_02)、[Concrete](https://polyhaven.com/a/concrete) 和 [Concrete Pavement](https://polyhaven.com/a/concrete_pavement)。

## 开发

使用 Node.js 18 以上版本，运行 `npm ci`、`npm run build` 和 `npm start`，打开 http://127.0.0.1:5198 。构建生成 `dist/`，由主站构建脚本复制到 `/ahut-campus/`。推送到 `main` 后，仓库现有宝塔发布流程会构建并同步。Three.js 的 MIT 许可随构建产物附带。

- `src/gate.js` 负责校门模型和通行区域，`src/residences.js` 负责楼号、立面和地图落点。
- `src/game.js` 管理输入、视角、骑行、时间和场景切换。
- `src/people.js` 和 `src/bike.js` 负责角色动画、学生路线与自行车。
- `src/real.js` 负责校园地图、通行与传送。`src/atmosphere.js` 负责昼夜光照、水面和桥。
- `src/buildings.js`、`src/landscape.js` 和 `src/campus.js` 创建建筑、地面、绿化和场地设施。
- `src/k1.js` 创建寝室和阳台。`src/rooms.js` 创建教室和食堂。`src/art.js` 提供通用几何体与材质。
