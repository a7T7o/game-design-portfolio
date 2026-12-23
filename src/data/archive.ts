export type ArchiveItem = {
  no: string;
  title: string;
  pages: number;
  file: string;
};

export type ArchiveSection = {
  key: string;
  title: string;
  items: ArchiveItem[];
};

export type ArchiveGroup = {
  key: string;
  title: string;
  note: string;
  sections: ArchiveSection[];
};

export const ARCHIVE_TOTAL = 18;
export const ARCHIVE_TOTAL_PAGES = 264;

export const ARCHIVE_GROUPS: ArchiveGroup[] = [
  {
    key: 'design',
    title: '设计文档',
    note: '围绕 AI NPC 与系统落地写下的个人设计文档，按 4 个专题归档。',
    sections: [
      {
        key: 'design-01',
        title: '01 动态日程设计案',
        items: [
          {
            no: '01',
            title: 'NPC 动态日程设计',
            pages: 10,
            file: 'files/design/01-dynamic-schedule/1-npc-dynamic-schedule.pdf',
          },
          {
            no: '02',
            title: 'NPC 日结规划 Prompt',
            pages: 10,
            file: 'files/design/01-dynamic-schedule/2-npc-daily-prompt.pdf',
          },
          {
            no: '03',
            title: 'NPC 日结规划 Prompt · 拼装对照',
            pages: 10,
            file: 'files/design/01-dynamic-schedule/3-prompt-assembly.pdf',
          },
        ],
      },
      {
        key: 'design-02',
        title: '02 NPC 记忆系统',
        items: [
          {
            no: '04',
            title: '记忆系统设计',
            pages: 20,
            file: 'files/design/02-npc-memory/1-memory-system.pdf',
          },
          {
            no: '05',
            title: '行为观察入度',
            pages: 15,
            file: 'files/design/02-npc-memory/2-behavior-observation.pdf',
          },
          {
            no: '06',
            title: '对话入度',
            pages: 9,
            file: 'files/design/02-npc-memory/3-dialogue-ingest.pdf',
          },
          {
            no: '07',
            title: '场景记忆树',
            pages: 9,
            file: 'files/design/02-npc-memory/4-scene-memory-tree.pdf',
          },
        ],
      },
      {
        key: 'design-03',
        title: '03 场景对象',
        items: [
          {
            no: '08',
            title: '场景对象状态与效果',
            pages: 5,
            file: 'files/design/03-scene-objects/1-states-and-effects.pdf',
          },
          {
            no: '09',
            title: '场景对象多阶段生命周期',
            pages: 4,
            file: 'files/design/03-scene-objects/2-multi-stage-lifecycle.pdf',
          },
          {
            no: '10',
            title: '效果库机制',
            pages: 7,
            file: 'files/design/03-scene-objects/3-effect-library.pdf',
          },
          {
            no: '11',
            title: '场景对象占用与恢复',
            pages: 6,
            file: 'files/design/03-scene-objects/4-occupancy-and-restore.pdf',
          },
        ],
      },
      {
        key: 'design-04',
        title: '04 UI 设计',
        items: [
          {
            no: '12',
            title: '管线可视化交互',
            pages: 6,
            file: 'files/design/04-ui/1-pipeline-visualization.pdf',
          },
          {
            no: '13',
            title: '管线可视化 · 房间剧场',
            pages: 4,
            file: 'files/design/04-ui/2-room-theater.pdf',
          },
          {
            no: '14',
            title: '记忆面板全量需求',
            pages: 4,
            file: 'files/design/04-ui/3-memory-panel-requirements.pdf',
          },
        ],
      },
    ],
  },
  {
    key: 'analysis',
    title: '游戏拆解',
    note: '个人游戏研究与拆解，共 4 篇。',
    sections: [
      {
        key: 'analysis-all',
        title: '拆解案',
        items: [
          {
            no: '15',
            title: '《荒野大镖客 2》拆解案',
            pages: 43,
            file: 'files/analysis/red-dead-redemption-2.pdf',
          },
          {
            no: '16',
            title: '《无畏契约》拆解案',
            pages: 35,
            file: 'files/analysis/valorant.pdf',
          },
          {
            no: '17',
            title: '《云顶之弈 × 金铲铲之战》拆解案',
            pages: 29,
            file: 'files/analysis/tft-jcc.pdf',
          },
          {
            no: '18',
            title: '《星露谷物语》拆解案',
            pages: 38,
            file: 'files/analysis/stardew-valley.pdf',
          },
        ],
      },
    ],
  },
];

export const ARCHIVE_ALL_ITEMS: ArchiveItem[] = ARCHIVE_GROUPS.flatMap((g) =>
  g.sections.flatMap((s) => s.items),
);

export const ARCHIVE_DISCLAIMER =
  '设计文档为个人系统设计记录，拆解案为个人研究，仅代表个人设计观点，不代表任何公司立场。';

export const ARCHIVE_SUMMARY = '14 份设计文档（4 个专题）+ 4 篇游戏拆解，共 18 份 PDF、264 页。';