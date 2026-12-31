# 功夫篮球 3.6.8 球员、序章与快速赛

加载页沿用大院的低分辨率背景和手绘 SVG 篮球。外墙与关卡图用 cwebp 质量 83，人脸图集质量 86，保留像素尺寸与采样坐标。加载缩略图宽 408 像素。

12 种脸型共用耳前和下颌的贴图边界。脸颊淡化原图自带的酒窝和阴影，保留眼、鼻、唇、胡须的局部纹理，明暗随球场光源变化。

快速赛的门派选择页与大厅共用实时球场和球员。飞龙与流云用现有骨骼演示绝技出手，伏虎用双人抢球动作。三联人物海报归档于 tools/legacy/schools.jpg，不随游戏打包。

tools/source/captains.jpg 是由内置图像工具生成、转为 JPEG 的原创四格材质，分别用于阳光、痞帅、鹅蛋和高颧。生成提示词附在文末。旧版阳光脸材质移到 tools/legacy/along.jpg，只在工程中归档。两级头部网格仍然取自原有球员，共用骨架。在静止姿势下校准眼距、鼻底、嘴唇和贴图边缘，眼睑在材质中遮住虹膜。眨眼只在近景出现，不参与比赛逻辑。

序章以当前存档的球员回忆过去。三幕分别展示和阿炳传球、张掌柜授拳、空场望筐。所有画面实时渲染，每幕由玩家手动翻页。沿用原有 26 场比赛动作和九个章节的进度索引。

# 功夫篮球 3.6.3 大厅历史记录

首页复用长乐里的实时 3D 球场、篮球和球员骨骼。球员占据中央展示区，可拖动转身，球衣姓名、号码、造型和信物取自角色存档。左侧为常用功能，右侧为生涯和快速赛，金色笔刷、印章与图标用 SVG 和 CSS 实现。历史封面不再随包发布。阿龙使用 dist/along.jpg 独立原创面部贴图，按瞳距、鼻翼和唇线调整投影，并在两级网格中调整颧颊和下颌。短碎发使用沿头型分层的发片。痞帅、硬朗和棱角使用 tools/source/faces.jpg。

下文保留早期版本记录。

# 功夫篮球 3.6 角色和徽章

tools/source/women.jpg 为新生成的四格女性面部图集。参考玩家提供的造型方向，沿用角色骨骼，调整脸颊、鼻梁和下颌顶点。近景眼睑与角膜使用同一组静止姿态坐标，虹膜、高光和睫毛只由图集提供。远景沿用相同的标志点。头发使用连续分缝曲面、侧发与动态马尾。dist/honors.webp 为九枚原创武侠篮球徽章，按行排列，成就后台使用 tap-assets 中的独立图标。游戏包不含用户参考截图。

# 功夫篮球 3.1 球员造型

新增 roster.jpg 和 women.jpg 两张原创生成的面部肤色图集，各四格。模型沿用 MODEL.txt 中注明的基础网格与共享骨骼，通过顶点变形调整面部轮廓、肩臂、腰胯和球衣版型。男女共用动作骨架，没有单独扫描的女性身体。发型为程序生成，马尾随移动摆动。当前版本以张掌柜和白芷出场，沿用旧版对应的球员编号。

# 功夫篮球 3.0.1 生涯实景

移除生涯肖像图集和海报布局。建角、赛前、拜师、球员、搭档、行装、赛程与结算都使用同一套实时球场和球员模型。球衣背印由 Canvas 生成，球员页支持转身。赛前镜头仅显示自己和领衔对手，2V2 的队友由搭档按钮选择，开球后四人上场。队员名单以球衣号识别。封面和快速赛的门派画保留。

# 功夫篮球 3.0 美术记录

长乐里沿用原封面。新增 rivals.jpg，四列两排分别为阿炳、林掌柜、白衣书生、铁牛、燕十三、冷锋、金城、主角。新增 world.jpg，四格分别为南街、码头、武馆、体育馆。两张图集均以原创描述生成。场景墙面复用图集，地面、道具、球员和球架仍为实时三维。大院与济生堂、夜市与夜擂、体育馆与总决赛各自共享背景，用材质和灯光区分。立绘是剧情原画，实战人物沿用四套骨骼角色及面部资产，按角色绘制球衣姓名、号码与颜色。

# 功夫篮球 2.8 美术制作记录

早期版本的大厅与门派选择采用同一位原创的黄衣 07 号控球手，背景为长乐里老街球场。新生成的两幅画面分别存为 dist/cover.jpg、dist/schools.jpg。大厅使用画面内的书法标题，按钮为可交互的独立控件。门派三幅动作按飞龙、流云、伏虎从左至右排列。暂停保留比赛的实时三维画面，移除原队徽图。旧版记录供追溯。

# 功夫篮球 2.7 美术制作记录

使用内置图像生成工具生成原画，转换为 JPEG 后用于游戏。文字按钮、计分、模式选项和装备栏都由游戏实时绘制。

## 首页 dist/cover.jpg

Design the final high-end illustrated Chinese sports video game key art for a widescreen mobile home page, horizontal 2.1:1 panorama, full bleed. A premium contemporary Asian graphic-design poster, visceral ink-wash realism meeting AAA game cover illustration on luminous warm off-white handmade paper. Strict art direction: at RIGHT x=70%, an original very handsome Chinese male martial artist basketball player in his mid twenties, spectacular dynamic airborne one-hand dunk with the orange pebbled basketball clearly in his outstretched hand at x=86%, y=20%. Powerful foreshortened athlete, dramatic low angle, very detailed realistically sculpted face turned right in 3/4 profile, wind blown short tousled black hair, flowing crimson silk headband, muscular arm, white cloth wraps, black sleeveless traditional kung fu vest, gold fine piping, frog fasteners, large crimson sash flying in wind, black loose shorts, bent knee kicking forward toward viewer in perspective. Strong iconic elegant silhouette with painterly ink flecks. Huge vermilion dry-brush sun disk behind him. A rim and net just entering from the far right top, near the ball. Black ink splashes explode into elegant gestural dry-brush trails. Along bottom right edge, finely hand-drawn old 1930s Cantonese tong lau courtyard buildings in monochrome ink receding into mist. Beautiful restrained color palette, charcoal paper ivory cinnabar red and warm orange, crisp editorial composition, no rain, not a photo.
LEFT x=7% to 43%, y=15% to 52%, create a superb, large custom FOUR Chinese character title in TWO stacked rows in exuberant BLACK authentic semi-cursive calligraphy with dry-brush flying whites, impactful legible strokes and original masterful lettering. Exact text first row “功夫” second row “篮球”. A tiny vermilion engraved seal beside the lettering. It must be legible. Completely clear ivory empty paper in bottom LEFT quadrant from x=0 to 47%, y=60% to 100%, reserved for interactive menu to add later. Quiet paper margins top 8% and left 6%. No UI at all, no buttons, no captions, no English, no other typography, no gradients or borders. Emphasize heroic face and the beautiful brushwork title as the two focal points.

## 暂停页 dist/pause.jpg

An asset sheet of TWO separate exquisite, iconic Chinese sports team crests rendered as sharp expressive dry ink brush paintings on a completely pure solid black (#000000) flat background. Wide horizontal composition, exactly 2:1 aspect ratio. LEFT square half centered at 25% x and 50% y: a striking warm ivory and pale gold traditional Chinese LONG DRAGON HEAD in profile looking INWARD to the RIGHT, sharp horns, open jaw, long whiskers, wild flowing mane made of controlled sweeps of gold paint. RIGHT square half centered at 75% x and 50% y: a striking scarlet vermilion and pale red roaring traditional Chinese TIGER HEAD with black stripes in profile looking INWARD to the LEFT, fierce eyes, jaws open. Each head is the SAME large visual size, two complementary Chinese brushwork emblems with energetic curving strokes. Heads only, no bodies. Like luxury esports meets masterful traditional Chinese ink on black paper. Dramatic readable silhouettes, high contrast, a few ink splatters, bold graphic reduction. Both fully contained, wide black margins, leave a clear black gap in the middle 12% of the image. No other elements. NO circles, no borders, no shields, no lettering, no calligraphy characters, no letters or text, no watermark, no interface, no gradients, no reflections, NO TEXT.

## 旧版门派海报 tools/legacy/schools.jpg

A 2.4:1 extra wide AAA sports game art asset of THREE equal width vertical character paintings edge-to-edge within one wide image. Triptych of FLYING DRAGON, FLOWING CLOUD, CROUCHING TIGER schools of kung fu basketball. NO text. NO letters. Each exact third is an independent square-ish composition. Full bleed no border, no gutters. Same acclaimed Chinese brush ink realism meets modern sports key art style in all three. Very handsome adult Chinese athletic men, accurate hands, strong readable dynamic action, distinct faces, traditional sleeveless frog button martial arts tops styled as basketball gear with wrist wraps. Strong cinematic shadows, luminosity, expressive sharp detail on faces with loose splattered ink background, antique textured paper, dynamic brush trails. NOT chibi. No interface. No recognizable celebrities.
Left third (0-33% width), warm dark burnt vermilion ground with a pale golden Chinese dragon curling in the background; an airborne young male athlete with wild black hair and a flowing red headband flying upwards toward the right with orange basketball cocked back above his shoulder ready to slam, black vest. Center third (33-66%), deep teal blue background with white clouds swirling; a different lean male athlete with long dark hair tied back and a loose white sleeveless tunic doing a beautiful long distance jump shot with ball in raised hands above forehead, turned three-quarters left, utterly focused. Right third (66-100%) honey ochre and charcoal background with striking tiger stripes, a powerful broad muscular male athlete with short buzzcut and amber sleeveless athletic kung fu tunic and white wrist wraps in a low stance coming at the viewer, reaching forward with an OPEN hand for a steal, behind him a roaring tiger emerging from the swirling ink.
Ensure each player centered at the horizontal middle of HIS OWN third (x=17%,50%,83%). All three faces near y=40%, medium close up. Bottom 25% darker fading to black ink. Three very distinct compositions with precise straight vertical cuts at one third and two thirds. Do not add any characters, symbols, captions, frames, logos, dividers, circles or buttons. This is a clean game texture atlas.

## 2.7.1 装备图集

用图像生成工具制作同一组深色背景的写实道具，按物品定义顺序排版，转为 WebP。kit.webp 为五列四行，依次为兵器、护具、轻功和前五颗篮球。relic.webp 为四列三行，接续烈焰篮球、七件奇物和三卷秘籍，最后一格为备用木箱。实战模型在 view.js 中用几何体构建。

短碎、前刺与纹理烫使用分层曲面和共享的程序发丝纹理。花纹坐标沿发束方向展开，发尖用透明度裁切；侧面和后颈各有短发层。

## 3.6.4 面部材质提示词

Create one single square production game texture atlas, consisting of exactly 4 adjacent perfectly equal square tiles in an invisible 2-by-2 grid, no margins, no gutters, no lettering anywhere. Art direction: very high quality stylized 3D character base-color faces for an original Chinese street basketball action game, painted like elegant contemporary sports manhua, clean athletic features with confident yet friendly human appeal. Semi-stylized videogame albedo painting, gentle painterly planes and warm soft color transitions, distinct expressive clean dark brows with fine strokes, clear almond eyes with moderately sized warm dark-brown irises, designed dark tapered upper lash line and a single small natural catchlight; subtly painted lips. No photorealistic skin, no plastic mannequin, avoid shiny gloss, no excessive grain, no freckles, no hard outline on face or nose, no exaggerated anime proportions. Flat even frontal illumination, shadowless warm skin tones across the image. Every square tile is an extreme closeup straight-on orthographic front view of a single original adult Chinese athlete, with absolutely level head, level eyes both looking straight ahead, very relaxed closed lips, no smile, soft neutral game idle expression, symmetrical. All four faces identically scaled and aligned, occupy whole tile, cropped at the mid forehead above eyebrows at the top edge, chin just above bottom, ears at outside edges, face width fills frame, hair tied back completely out of frame, no strands of hair or accessories on skin. Target vertical positions within each tile: pupils at 36% height, lip seam at 73% height, chin at 96%. Inter-pupil distance one third of tile width. Close face material sheets, no clothes, no bodies. Top left hero: strikingly handsome athletic man age 23, sunny, sporty, effortlessly confident, straight dark brows, clean masculine jaw, warm honey skin, energetic gentle determined eyes, natural youthful looks. Top right: handsome man age 25 with a sharper slightly angular face and defined bold slightly angled eyebrows, medium warm sun-kissed skin, composed sharp gaze. Bottom left heroine: exceptionally lovely woman age 23 with delicate oval face, pretty dark eyes, subtle fine curved brows, slight peach blush and healthy peach-pink lips, serene kind expression. Bottom right: elegant athletic woman age 25 with neat rising eyebrows, slightly sharper eyes, fine eyeliner, warm natural skin and coral lips. Original characters only, no recognizable people. All four tiles must match as a single game art style. No accessories, no text, no makeup gloss, no smiles, no teeth.
