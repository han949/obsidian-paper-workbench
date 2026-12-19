# 怎样改进工作台

欢迎补充一个可以复算的例子、修复链接、澄清容易误解的步骤，或给出一份更好用的模板。

## 提交前

1. 先说明读者在哪个阶段遇到了什么困难，以及改动后能做出哪个判断。
2. 改动指南时给出动作和完成标准。涉及具体期刊、报告规范或工具时附上可核查的原始链接，说明适用范围。
3. 使用虚构或获准公开的材料。避免上传真实论文记录、审稿信、校样链接、受限材料、个人路径和任何账号凭据。
4. 在 `vault/` 写 UTF-8 Markdown。内部链接用行内相对路径并保留扩展名。需要跳转到小节时，优先使用不含空格与标点的中文小标题。新增文件须加入 [manifest.txt](manifest.txt)，并从已有笔记链接到它。

## 本地检查

在仓库根目录使用 Python 3.10 或更高版本。所有命令只依赖标准库。

```sh
python tools/build.py --check
python -m unittest discover -s tools -p "test_*.py"
python tools/build.py
```

检查阶段读取清单，核验文件路径和内部链接，确认所有清单项目都能从路线图打开。构建会生成 `dist/obsidian-paper-workbench.zip`。解压后验证路线图、模板和进度视图，特别留意表格中的链接与别名。

发布包只包含清单内的内容、空的「论文记录」文件夹、自动生成的模板目录设置、来源与许可。不要在仓库目录中撰写私人稿件。构建清单只控制 ZIP，提交前还要检查 Git 的暂存内容。

## 网页与单文件离线版

网页由 `docs/` 提供，直接打开 `docs/index.html` 即可试用。在 `docs/fields.js` 维护表单，已有字段 ID 和勾选项的次序会影响旧备份的读取，修改时请考虑兼容性。指南与示例在 `vault/` 下维护。

```sh
python tools/build_web.py
node --test tools/test_web.cjs tools/test_ai.cjs
```

构建会重新生成 `docs/guides.js`，再把网页、样式、脚本与插画合并为 `dist/paper-workbench.html`。网页测试使用 Node.js 20 或更高版本，无需安装 npm 包。手动验证时请用虚构数据检查刷新、增删表格行、切换论文、导出再导入和手机布局。不要把浏览器存储和测试下载物提交到仓库。

## AI 助手

`docs/ai-prompts.js` 管理分阶段任务，`docs/ai-auth.js` 处理 OpenRouter 用户授权，`docs/ai.js` 管理预览、模型请求和用户确认后的写回。不要将任何用户密钥、助手请求或未采纳的模型回复写入永久存储、日志或导出文件。新增服务时核对页面的连接白名单与接口地址，确认密钥只能发往用户选择的服务。使用模拟凭据测试授权成功、取消、过期、跨窗口隔离、网络错误和中止请求。

## 许可与来源

[工作台内容](vault/)由 [han949 和项目贡献者](https://github.com/han949/obsidian-paper-workbench)提供，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。如需署名，可写「改编自 han949 等的《学术论文工作台》，CC BY 4.0」，附上来源、许可链接和改动说明。网页程序与[工具代码](tools/)采用 [MIT 许可](tools/LICENSE)。外部链接指向的资料由相应作者或机构发布。
