// 字段 id 与勾选项顺序用于识别已保存的记录。示例只放在提示中。
window.PAPER_SECTIONS = [
  {
    id: 's1', title: '构思选题', heading: '构思与选题',
    intro: '把感兴趣的方向写成一句能用证据回答的问题。',
    tip: '把问题念给同伴听，请对方复述谁需要这个答案、答案会改变什么决定。',
    groups: [
      {
        title: '选题卡',
        fields: [
          { id: 'question', label: '研究问题', type: 'area', placeholder: '在未参与训练的海岸区，加入雷达特征后，林地制图的漏分和误报会怎样变化？' },
          { id: 'kind', label: '论文类型', type: 'select', half: true, options: ['综述型', '方法型', '数据型', '科学发现型', '理论型', '评估型', '其他'] },
          { id: 'area', label: '研究领域', type: 'text', half: true, placeholder: '如遥感制图、教育评价、城市史' },
          { id: 'motivation', label: '研究背景与动机', type: 'area', placeholder: '哪次观察、哪两篇结论相反的论文，或哪个实际困难让你想追问下去？记下出处。' },
          { id: 'contribution', label: '预期贡献', type: 'area', placeholder: '谁会引用这篇文章？他们能据此作出什么判断，或使用什么新资料？' }
        ]
      },
      {
        title: '界定问题',
        fields: [
          { id: 'scope', label: '研究对象与范围', type: 'area', placeholder: '研究谁、何时何地、一条记录代表什么？哪些对象暂不讨论？' },
          { id: 'contrast', label: '要比较的条件或解释', type: 'area', placeholder: '写下两种可能的解释。哪种观察能把它们区分开？' },
          { id: 'scenarios', label: '预想几种结果', type: 'table', cols: ['可能的结果', '会改变的判断', '还需排除的解释'] }
        ]
      },
      {
        title: '判断可行性',
        fields: [
          { id: 'firstEvidence', label: '第一份可用证据', type: 'area', placeholder: '从哪里取得？需要哪些许可？用一小份材料先试什么？' },
          { id: 'fallback', label: '何时收窄选题', type: 'area', placeholder: '如果关键材料拿不到，仍有价值且能回答的较小问题是什么？' },
          { id: 's1Done', label: '选题自查', type: 'checks', items: [
            '能用一句话说明研究对象、问题和答案的用途。',
            '考虑过与预期相反或差异很小的结果。',
            '已找到可核查的第一份证据，知道据此要做什么决定。'
          ] }
        ]
      }
    ]
  },
  {
    id: 's2', title: '文献定位', heading: '查找文献与确定贡献',
    intro: '对照最接近的研究，找出仍值得检验的差异。',
    tip: '只有摘要时标明「仅摘要」，把需要核对原文的方法、数字和图表单独列出。',
    groups: [
      {
        title: '检索记录',
        fields: [
          { id: 'searchFocus', label: '本轮要查的问题', type: 'area', placeholder: '哪种前人工作最可能已经回答了你的问题？用哪篇已知文献检查有没有漏检？' },
          { id: 'searchTerms', label: '主题词与同义词', type: 'text', placeholder: '按对象、方法和应用情景分组，补上旧称与缩写' },
          { id: 'searchLog', label: '每次检索', type: 'table', cols: ['日期与数据库', '检索式及字段', '限制与命中数', '保存位置及线索'] }
        ]
      },
      {
        title: '比较关键文献',
        fields: [
          { id: 'closestWorks', label: '原文证据', type: 'table', cols: ['编号与来源', '对象与范围', '方法与参照', '作者报告的发现', '页码或图表'] },
          { id: 'opposingWork', label: '最有力的相反证据', type: 'area', placeholder: '哪一篇最可能改变你的判断？核对研究对象、材料和比较条件，写下原文位置。' }
        ]
      },
      {
        title: '写出本文的位置',
        fields: [
          { id: 'knownFindings', label: '已有认识与分歧', type: 'area', placeholder: 'A 在什么条件下发现了什么？B 改变了哪些条件？哪些分歧仍未解决？附文献编号。' },
          { id: 'researchGap', label: '本研究补充的证据', type: 'area', placeholder: '本文准备再做哪项比较？如属重复验证，说明为什么需要在这些条件下重做。' },
          { id: 's2Done', label: '文献核查', type: 'checks', items: [
            '已换用同义词或追查引文，寻找最接近和结论相反的研究。',
            '关键判断已核对原文版本和出处，能分清原作者的发现与自己的解释。',
            '能写出有出处的已有认识、尚存的疑问和本文打算补充的证据。'
          ] }
        ]
      }
    ]
  },
  {
    id: 's3', title: '研究设计', heading: '研究方案与分工',
    intro: '先画一张空结果表，再决定要收集哪些材料。',
    tip: '试做时给最终检验留出独立材料，避免一边看测试结果一边改方案。',
    groups: [
      {
        title: '确定研究范围',
        fields: [
          { id: 'planVersion', label: '方案版本', type: 'text', half: true, placeholder: '版本号及存放位置' },
          { id: 'planDate', label: '方案确认日期', type: 'date', half: true },
          { id: 'sampling', label: '材料来源与选取规则', type: 'area', placeholder: '从哪个总体或材料库选取？抽样单位与分析单位是什么？如何处理重复、异常和缺失？' },
          { id: 'adequacy', label: '材料充分性的依据', type: 'area', placeholder: '希望辨别多小的差异？样本量能否支持分组？做访谈或文本研究时，满足什么条件就停止收集？' }
        ]
      },
      {
        title: '安排比较与检验',
        fields: [
          { id: 'design', label: '比较设计与替代解释', type: 'area', placeholder: '分组依据是什么？哪些条件保持一致？还有什么因素也能解释观察到的差异？' },
          { id: 'measures', label: '指标或判断依据', type: 'area', placeholder: '定义主要指标、单位、差值方向与不确定性估计办法，或列出材料编码和判断规则。' },
          { id: 'plannedResults', label: '预拟主结果表', type: 'table', cols: ['比较对象', '所需证据', '拟报告的结果', '何时改变判断'] },
          { id: 'robustnessPlan', label: '补充与探索性分析', type: 'area', placeholder: '准备怎样更换样本、假设或解释来检验结论？哪些比较只供探索？' }
        ]
      },
      {
        title: '分工与实施条件',
        fields: [
          { id: 'roles', label: '合作分工', type: 'table', cols: ['参与人', '任务及交付物', '复核安排', '署名约定与复议时间'] },
          { id: 'permissions', label: '审批、许可与注册', type: 'area', placeholder: '逐项说明伦理审查、同意、采集许可、方案注册与数据使用条件的适用性，记下批准依据或不适用理由。' },
          { id: 'pilot', label: '小规模试做', type: 'area', placeholder: '用什么材料试过？记录耗时、缺漏、试填结果表时的困难和继续或暂停的理由。' }
        ]
      },
      {
        title: '确认方案',
        fields: [
          { id: 'planChanges', label: '方案变更', type: 'table', cols: ['日期与版本', '原计划与改动', '原因及是否已看结果', '影响与处理'] },
          { id: 's3Done', label: '实施前核查', type: 'checks', items: [
            '按方案可以选取材料、进行比较并解释会改变判断的结果。',
            '已确认分工，办妥开展相关工作前需要的审批和许可。',
            '已用小样试填主表，确认正式研究所需的材料和实施条件。'
          ] }
        ]
      }
    ]
  },
  {
    id: 's4', title: '材料收集', heading: '收集材料与记录方法',
    intro: '从原始材料到分析结果，记录每一步的去向。',
    tip: '涉及个人或保密资料时只记代号，身份对应表和原件留在获准访问的位置。',
    groups: [
      {
        title: '登记原始材料',
        fields: [
          { id: 'materials', label: '来源清单', type: 'table', cols: ['编号与版本', '来源与获取日', '覆盖范围', '使用条件', '存放位置'] },
          { id: 'codebook', label: '字段与判读规则', type: 'area', placeholder: '解释单位、缺失码或分类标准。判读人当时能看到什么材料？有分歧时谁依据什么复核？' }
        ]
      },
      {
        title: '记录实际过程',
        fields: [
          { id: 'processLog', label: '采集与处理日志', type: 'table', cols: ['日期与执行人', '输入编号', '操作及参数版本', '输出编号与位置', '偏离方案处'] },
          { id: 'flowCounts', label: '各步材料数量', type: 'table', cols: ['步骤与单位', '进入', '剔除及原因', '待定', '保留'] },
          { id: 'missingImpact', label: '缺失与排除的影响', type: 'area', placeholder: '未保留的记录是否集中在某类对象或某个时期？计数单位变化时说明前后怎样对应。' }
        ]
      },
      {
        title: '抽查与方法草稿',
        fields: [
          { id: 'traceAudit', label: '反向抽查记录', type: 'area', placeholder: '从一个输出找回输入、处理步骤和运行环境。重做一小段，记录差异与处理。' },
          { id: 'methodsDraft', label: '实际方法段', type: 'area', placeholder: '按实际顺序写出选取、处理、复核和排除过程，把与原计划不同的地方说清楚。' },
          { id: 's4Done', label: '材料核查', type: 'checks', items: [
            '能按编号找回原件，并解释纳入或排除具体记录的理由。',
            '各步的记录数、缺失和计数单位均可核对。',
            '已抽查处理结果，方法草稿与实际操作相符。'
          ] }
        ]
      }
    ]
  },
  {
    id: 's5', title: '分析图表', heading: '分析验证与制作图表',
    intro: '把每条主要结论连到能直接支持它的证据。',
    tip: '比例从 20% 变为 40% 时，上升了 20 个百分点，相对增幅为 100%。',
    groups: [
      {
        title: '复核主要结果',
        fields: [
          { id: 'resultSource', label: '分析版本与结果位置', type: 'text', placeholder: '输入版本、分析记录、结果表号或原始材料编号' },
          { id: 'resultAudit', label: '复算或复核过程', type: 'area', placeholder: '选一项主要发现，从原始记录重做。核对分子分母、权重、单位与区间算法，或复查引文语境和编码。' },
          { id: 'sensitivity', label: '敏感性与不确定性', type: 'area', placeholder: '换一组样本、参数或解释后，方向和幅度怎么变？哪些小差异还无法分辨？' }
        ]
      },
      {
        title: '判断结论能写到哪里',
        fields: [
          { id: 'claims', label: '逐条核对结论', type: 'table', cols: ['结论草稿', '直接证据与位置', '反例或其他解释', '修订后的表述'] },
          { id: 'exploration', label: '计划外发现', type: 'area', placeholder: '何时、怎样注意到这个现象？还需哪些独立材料，才能把它当作可靠的发现？' }
        ]
      },
      {
        title: '检查图表与说明',
        fields: [
          { id: 'figures', label: '图表清单', type: 'table', cols: ['图表编号', '要回答的问题', '一句话答案', '来源与导出版本'] },
          { id: 'captions', label: '图注与表注草稿', type: 'area', placeholder: '每个点代表什么？写清组别、样本量、误差线和缺测标记。地图另注明时间、尺度与分级规则。' },
          { id: 's5Done', label: '结果核查', type: 'checks', items: [
            '主分析和探索性发现已分开，反向结果和不确定性也有交代。',
            '每项主要结论均有出处，表述范围与证据相符。',
            '图表与原始结果版本一致，按发表尺寸检查过坐标、单位、符号和图例。'
          ] }
        ]
      }
    ]
  },
  {
    id: 's6', title: '初稿审阅', heading: '撰写初稿与合作者审阅',
    intro: '先写清最重要的发现，再组织全文的论证。',
    tip: '请一位没参与分析的读者只看摘要和主图，复述研究发现及其适用条件。',
    groups: [
      {
        title: '安排全文主线',
        fields: [
          { id: 'mainAnswer', label: '给读者的一句话答案', type: 'area', placeholder: '回到最初的问题，写出在什么条件下得到了什么答案，以及它会改变读者的哪项判断。' },
          { id: 'outline', label: '逐段提纲', type: 'table', cols: ['章节与段落', '本段任务', '中心句', '图表或文献依据'] },
          { id: 'supplementPlan', label: '正文与补充材料', type: 'area', placeholder: '按论证顺序列出主图和主表。哪些细节移到补充材料？正文在哪里提示读者查阅？' }
        ]
      },
      {
        title: '试写关键段落',
        fields: [
          { id: 'introDraft', label: '引言草稿', type: 'area', placeholder: '谁面临什么问题？前人已解释到哪里？还缺哪项证据？本文怎样取得它？' },
          { id: 'resultsDraft', label: '结果段', type: 'area', placeholder: '从一张主表或一组材料开始，写出观察、比较条件和例外，注明证据位置。' },
          { id: 'discussionDraft', label: '讨论与结论', type: 'area', placeholder: '结果与哪些研究一致或冲突？哪种解释最可信？还有哪些局限？最后直接回答研究问题。' },
          { id: 'abstractDraft', label: '摘要草稿', type: 'area', placeholder: '依次交代问题、对象、设计、关键发现与适用范围，核对每个数字在正文中的出处。' },
          { id: 'keywords', label: '关键词', type: 'text', placeholder: '读者检索同类研究时最可能使用哪些词？' }
        ]
      },
      {
        title: '作者审阅与定稿',
        fields: [
          { id: 'citations', label: '关键引文', type: 'table', cols: ['稿件原句', '来源与版本', '原文位置及条件', '支持程度与修改'] },
          { id: 'authorReview', label: '内部审阅记录', type: 'table', cols: ['稿件版本', '审阅人及问题', '意见与日期', '处理及理由', '确认记录'] },
          { id: 's6Done', label: '定稿核查', type: 'checks', items: [
            '题目、摘要、图表和结论使用一致的数字与范围。',
            '关键引文已回到原文核对，文内引用与文末书目逐一对应。',
            '全体作者确认贡献、署名、拟投期刊和同一份待投稿件。'
          ] }
        ]
      }
    ]
  },
  {
    id: 's7', title: '选刊投稿', heading: '选择期刊与提交稿件',
    intro: '按读者和栏目选刊，对照作者指南准备投稿。',
    tip: '打开投稿系统生成的审稿文件逐页检查，尤其留意缺失的附件、公式和特殊符号。',
    groups: [
      {
        title: '比较候选期刊',
        fields: [
          { id: 'journalCriteria', label: '选刊条件', type: 'area', placeholder: '读者在哪里寻找这类证据？对栏目、费用、发表方式和资料共享有哪些明确要求？' },
          { id: 'candidates', label: '候选刊物比较', type: 'table', cols: ['刊名与官网', '读者及相近论文', '栏目与评审方式', '许可与费用', '取舍理由'] },
          { id: 'authorGuide', label: '本次投稿要求', type: 'area', placeholder: '记下作者指南网址、查询日和栏目。逐项摘录篇幅、图表、匿名、预印本、数据、代码与 AI 披露要求。' }
        ]
      },
      {
        title: '准备提交材料',
        fields: [
          { id: 'coverLetter', label: '投稿信草稿', type: 'area', placeholder: '说明拟投栏目、读者面临的问题、本文的关键证据和适用范围，以及为什么适合该刊。补上期刊要求的声明。' },
          { id: 'disclosures', label: '作者信息与声明', type: 'area', placeholder: '核对署名、贡献、基金、利益冲突、伦理、关联稿件、材料授权和工具使用情况，记下已确认的声明版本。' },
          { id: 'filesSubmitted', label: '上传文件与系统字段', type: 'table', cols: ['项目及类别', '文件名与版本', '核对人', '预览检查结果'] },
          { id: 'preSubmitChecks', label: '提交前确认', type: 'checks', items: [
            '所有作者同意提交，稿件未在另一刊同时审理。',
            '已按期刊要求完成声明、授权与匿名检查，核验资料入口和必要的审稿人信息。',
            '系统合成稿与各附件均已打开核对，上传类别正确。'
          ] }
        ]
      },
      {
        title: '保存提交凭据',
        fields: [
          { id: 'submittedOn', label: '提交日期', type: 'date', half: true },
          { id: 'manuscriptId', label: '稿件编号', type: 'text', half: true, placeholder: '系统分配的稿号' },
          { id: 'submissionRecord', label: '系统状态与存档位置', type: 'area', placeholder: '记下状态、回执、系统合成稿和实交文件的位置。再次投稿时保留旧记录。' },
          { id: 's7Done', label: '投稿完成', type: 'checks', items: [
            '系统已显示提交成功或已收到正式回执。',
            '可以按本次提交记录找回实际上传的全套文件。'
          ] }
        ]
      }
    ]
  },
  {
    id: 's8', title: '评审修回', heading: '同行评审、修回与转投',
    intro: '先读编辑决定，再把每条意见对应到具体修改。',
    tip: '一条意见有两个问题时分别编号，等清稿排版完成再回填回复信的页码和行号。',
    groups: [
      {
        title: '读懂编辑决定',
        fields: [
          { id: 'editorLetters', label: '历轮决定信', type: 'table', cols: ['轮次与稿号', '收到日期', '编辑决定', '优先事项', '来信位置'] },
          { id: 'extensionLog', label: '时间安排与延期记录', type: 'area', placeholder: '注明编辑要求的时区和内部审阅安排。如需延期，分别记录申请内容与编辑确认。' }
        ]
      },
      {
        title: '逐点处理意见',
        fields: [
          { id: 'reviewTasks', label: '待核查的问题', type: 'table', cols: ['意见编号', '核心疑问', '记录或补充分析', '分工与处理结果'] },
          { id: 'responses', label: '逐点回复', type: 'table', cols: ['编号与原意见', '答复及依据', '修改后原文', '节名与页行号'] },
          { id: 'replyDraft', label: '复杂问题的回复草稿', type: 'area', placeholder: '注明意见编号，正面回答后给出核查过程和结果。无法按建议修改时，说明具体限制、替代处理与结论变化。' }
        ]
      },
      {
        title: '如需申诉或转投',
        fields: [
          { id: 'decisionReview', label: '拒稿原因与申诉依据', type: 'area', placeholder: '哪些疑问需要新证据？哪些涉及期刊范围？若有事实误判，记下直接证据、申诉条件、处理状态与结果。' },
          { id: 'transferPlan', label: '转投安排', type: 'area', placeholder: '留下原刊终止审理的依据，说明换刊后如何调整引言、投稿信和附件，以及作者的确认情况。' }
        ]
      },
      {
        title: '记录本轮结果',
        fields: [
          { id: 'revisionHistory', label: '修回与转投记录', type: 'table', cols: ['轮次与日期', '处理方式', '稿件和回复版本', '回执或决定依据'] },
          { id: 's8Done', label: '本轮核查', type: 'checks', items: [
            '已逐项处理编辑要求和审稿意见，未采纳的建议有明确理由。',
            '涉及的正文、图表、回复及附件均与本轮决定相符，作者已确认处理方案。',
            '已保存修回回执、转投安排或正式录用通知，能查到对应版本。'
          ] }
        ]
      }
    ]
  },
  {
    id: 's9', title: '校样发表', heading: '录用、校样与正式发表',
    intro: '对照接受稿核校，再从正式页面逐项复查。',
    tip: '核对校样时单看一遍负号、小数点、上下标与单位，一个字符就可能改变结论。',
    groups: [
      {
        title: '办理录用与出版手续',
        fields: [
          { id: 'acceptedOn', label: '录用日期', type: 'date', half: true },
          { id: 'acceptedFiles', label: '录用信与接受稿', type: 'text', half: true, placeholder: '保存位置与文件版本' },
          { id: 'publicationTerms', label: '出版协议与手续', type: 'area', placeholder: '记录出版方联系人、许可选择、费用核验、作者信息确认和最终图件交付情况。' }
        ]
      },
      {
        title: '合并校样意见',
        fields: [
          { id: 'proofChanges', label: '排版问询与更正单', type: 'table', cols: ['问询号或位置', '校样原文', '更正或答复', '依据与影响', '复查结果'] },
          { id: 'proofReturn', label: '校样交回记录', type: 'area', placeholder: '记下汇总人、交回日期和回执位置。涉及实质结果的更正，另记编辑处理意见。' },
          { id: 'proofChecks', label: '校样核对', type: 'checks', items: [
            '作者姓名、顺序、单位、通信信息、基金、致谢与声明均已确认。',
            '已核对图表、公式、符号、参考文献和附件，并逐一答复排版问询。',
            '已汇总作者意见并交回校样，实质性错误已告知编辑并跟进。'
          ] }
        ]
      },
      {
        title: '核实正式版本与归档',
        fields: [
          { id: 'publishedVersion', label: '上线版本与稳定标识', type: 'text', placeholder: '网页标明的版本、首次上线日、DOI 或其他标识' },
          { id: 'fullCitation', label: '完整引文', type: 'area', placeholder: '按正式页面记录作者、年份、题名、刊名、卷期、页码或文章号及稳定标识。' },
          { id: 'archive', label: '可引用与可复用的材料', type: 'table', cols: ['材料及版本', '存档位置', '许可及解禁日期', '访问测试'] },
          { id: 'postPublication', label: '上线后更正与复盘', type: 'area', placeholder: '如有错误，记下位置、影响、编辑反馈与更正结果。还有什么问题值得下一篇文章继续研究？' },
          { id: 's9Done', label: '发表核查', type: 'checks', items: [
            '已从正式文章页核对版本、作者、日期、标识和引文，并复查校样更正。',
            '已从读者入口检查图表、附件和相关材料，确认可访问范围。',
            '已按协议归档允许保存的版本，并更新论文记录中的发表信息。'
          ] }
        ]
      }
    ]
  },
  {
    id: 'review', title: '综述专题', heading: '综述检索与证据综合',
    intro: '逐步记录文献从检索命中到支持结论的过程。',
    tip: '两篇报告来自同一研究时，保留两个报告编号并指向同一个研究编号，避免重复计算样本。',
    groups: [
      {
        title: '拟定综述方案',
        fields: [
          { id: 'reviewType', label: '综述类型', type: 'select', half: true, options: ['叙述性综述', '范围综述', '系统综述', '其他'] },
          { id: 'reviewProtocol', label: '方案与注册信息', type: 'text', half: true, placeholder: '版本、日期、位置及注册号（如有）' },
          { id: 'reviewScope', label: '综述目的与纳入范围', type: 'area', placeholder: '为什么选这种综述？列出研究对象、比较条件、时间和语言范围、纳入条件及有优先顺序的排除理由。' },
          { id: 'reviewRules', label: '分工与综合规则', type: 'area', placeholder: '谁筛选、提取和复核？怎样处理分歧、重叠样本和缺失？预定分组、质量评价与不合并估计的条件是什么？' },
          { id: 'reviewChanges', label: '计划调整', type: 'table', cols: ['日期', '原定与新做法', '调整依据', '影响及处理'] }
        ]
      },
      {
        title: '检索与筛选',
        fields: [
          { id: 'reviewBatches', label: '检索批次', type: 'table', cols: ['批次与日期', '平台及来源', '字段与限制', '命中与导出数', '原始文件位置'] },
          { id: 'reviewSearch', label: '完整检索式与去重规则', type: 'area', placeholder: '按批次粘贴实际检索式，保留括号和字段。写明代表作漏检、引文追踪、查重工具与人工复核过程。' },
          { id: 'reviewScreen', label: '检索记录 R 与初筛', type: 'table', cols: ['批次与 R', '题名或标识', '去重后保留的 R', '初筛与复核', '全文状态与报告 P'] },
          { id: 'reviewFullText', label: '全文报告 P 与纳排决定', type: 'table', cols: ['P 与全文位置', '各人判断', '最终决定与主因', '原文依据', '分歧处理'] },
          { id: 'reviewLinks', label: '报告 P 与研究 S 的关联', type: 'table', cols: ['报告 P', '研究 S', '关联依据与样本重叠', '采用的结果及理由'] },
          { id: 'reviewCounts', label: '筛选流程计数', type: 'table', cols: ['环节与单位', '进入数', '剔除或待定数', '保留数', '核对依据'] }
        ]
      },
      {
        title: '提取与评价证据',
        fields: [
          { id: 'reviewExtract', label: '原始证据', type: 'table', cols: ['S 与分组', 'P 与页表位置', '对象和比较条件', '指标、单位与原值', '换算与复核'] },
          { id: 'reviewQuality', label: '质量与偏倚判断', type: 'table', cols: ['研究及结果', '评价规则', '判断与依据', '对综合的影响'] },
          { id: 'reviewSynthesis', label: '按子问题综合', type: 'table', cols: ['子问题', '可用的 S 及数量', '未采用的理由', '分歧与解释', '结论与适用范围'] },
          { id: 'reviewLimits', label: '反例与证据局限', type: 'area', placeholder: '哪项反例最能改变解释？调整分组或排除可疑结果后结论怎样变化？还有哪些检索限制？' }
        ]
      },
      {
        title: '投稿与修回时更新',
        fields: [
          { id: 'reviewUpdates', label: '补检与重算', type: 'table', cols: ['核查日与检索截止日', '批次或未补检理由', '新增报告与研究数', '结论变化', '版本与复核人'] },
          { id: 'reviewDone', label: '综述核查', type: 'checks', items: [
            '能解释代表作与反例的选取依据，关键文献版本、更正与撤稿情况已经核查。',
            '按需要分别核对记录、报告、研究和各项综合的数量，识别了重复样本。',
            '任选一条主要结论，都能经研究编号、报告和原文位置核查证据。',
            '已检查适用的报告清单、检索策略和更新记录，稿件与附件版本一致。'
          ] }
        ]
      }
    ]
  }
];
