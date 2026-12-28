import {teacherSnapshot,restoreTeacherCourse} from '../src/teacher-transfer.js';
import {validateTeacherCourse} from '../src/teacher-course.js';
import {cloudPresentation} from '../src/cloud-presentation.js';
/**
 * 【繁體中文註解版】本機示範資料與模擬 RPC
 * 攔截前端 API 呼叫，用虛構身分與記憶體看板展示互動。
 * 這不是正式 Google 登入或 Drive 保存；重新開啟示範頁不保證保留資料。不能用示範成功證明線上容量。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；v0.2.67 文字雲可靠保存變更見 docs/WORD-CLOUD-RELIABILITY.md。
 */
import { activityScheduleState, setActivitySchedule } from '../src/activity-schedule.js';
import * as peerReview from '../src/peer-review.js';
import { groupRoster, manageGroups } from '../src/groups.js';
import { classroomRoster, mergeClassroomRoster } from '../src/classroom.js';
import { courseSnapshot, validateCourse, buildCourseBoard } from '../src/course-package.js';
import { fileChecksum, CHUNK_BYTES } from '../src/transfer-client.js';
import { teacherRoster, changeCoTeacher } from '../src/co-teachers.js';
// Only embedded in PREVIEW.html. Never included in the Google deployment.
import demoPhoto1 from '../test/fixtures/album-01.png';
import demoPhoto2 from '../test/fixtures/album-02.png';
import demoPhoto3 from '../test/fixtures/album-03.png';
import demoPDF from '../test/fixtures/reader-demo.pdf';
import { copyItem } from '../src/copying.js';
import { cloneTeachingBoard, createBlankTeachingBoard } from '../src/board-copy.js';
import * as core from '../src/core.js';
import { teacherAi } from '../src/ai-posts.js';
import sha256 from 'node-forge/lib/sha256.js';
import { shareSnapshot } from '../src/share-data.js';
import * as sticky from '../src/sticky-board.js';
import * as cloud from '../src/word-cloud.js';
import { learning } from '../src/learning.js';
import { getParticipation } from '../src/participation.js';
import * as lottery from '../src/lottery.js';
const demoParams = new URLSearchParams(location.search);
if (/^[a-f0-9]{64}$/.test(demoParams.get('wordcloud') || ''))
  document.body.dataset.wordcloud = demoParams.get('wordcloud');
if (['board', 'preview', 'slides'].includes(demoParams.get('embed'))) {
  document.body.dataset.embed = demoParams.get('embed');
  document.body.dataset.autoplay = demoParams.get('autoplay') === '1' ? '1' : '0';
}
const teacher = { sub: 'teacher', name: '林老師', email: 'teacher@example.invalid' },
  student = { sub: 'student', name: '小安', email: 'student@example.invalid' },
  other = { sub: 'other', name: '小晴', email: 'other@example.invalid' };
const now = new Date().toISOString();
let board = core.createBoard(teacher, now);
board.title = '我們的學習風景';
board.description = '把課堂的觀察與靈感放上來。每一張卡片，都是我們一起學習的足跡。';
core.joinBoard(board, student, now);
core.joinBoard(board, other, now);
[
  [
    teacher,
    'notice',
    '今天，一起看見日常的不同',
    '走出教室，觀察校園裡的一個角落。\n\n記錄你看到了什麼，以及這個發現讓你想到的問題。',
    'published',
  ],
  [
    teacher,
    'notice',
    '分享的三個小提醒',
    '① 標題寫下你的發現\n② 內文說明觀察與想法\n③ 尊重每一位同學的表達',
    'published',
  ],
  [
    student,
    'share',
    '樹下的小小世界',
    '原來同一棵樹的兩邊，苔蘚長得不太一樣。會不會和日照的時間有關？',
    'published',
  ],
  [
    other,
    'share',
    '午后的影子',
    '我在早上和下午觀察旗桿的影子，發現方向和長度都有變化。',
    'published',
  ],
  [
    student,
    'question',
    '為什麼葉子的形狀不同？',
    '不同形狀的葉子，接收陽光的方式也會不同嗎？',
    'pending',
  ],
].forEach(([identity, sectionId, title, body, status], i) => {
  const r = core.submitPost(
    board,
    identity,
    { operationId: 'demo-operation-' + String(i).padStart(4, '0'), sectionId, title, body },
    now,
  );
  r.post.status = status;
});
const demoPoll = core.submitPost(
  board,
  teacher,
  {
    operationId: 'demo-poll-00000001',
    sectionId: 'question',
    title: '下次課堂，你想用哪種方式學習？',
    body: '選出你最喜歡的活動；每人一票，可更改選擇。',
    color: 'mint',
    poll: {
      options: [
        { id: 'demo-choice-00001', label: '戶外觀察' },
        { id: 'demo-choice-00002', label: '小組討論' },
        { id: 'demo-choice-00003', label: '動手實作' },
      ],
    },
  },
  now,
).post;
core.castVote(board, other, {
  postId: demoPoll.id,
  optionId: 'demo-choice-00003',
  pollRevision: 1,
  baseRevision: 0,
  operationId: 'demo-vote-00000001',
});
let identity = teacher,
  demoJoinCode = '123456',
  demoJoinRevision = 1;
const demoJoinOperations = new Map(),
  attachmentBytes = new Map(),
  demoUploads = new Map();
const demoPhotos = [demoPhoto1, demoPhoto2, demoPhoto3].map((data, i) => {
  const a = {
    id: 'f'.repeat(63) + (i + 1),
    name: '相片集示範-' + (i + 1) + '.png',
    mime: 'image/png',
    size: atob(data.split(',')[1]).length,
    ownerSub: teacher.sub,
    status: 'ready',
    source: 'upload',
  };
  attachmentBytes.set(a.id, data.split(',')[1]);
  return a;
});
board.assets = [...(board.assets || []), ...demoPhotos];
core.submitPost(
  board,
  teacher,
  {
    operationId: 'demo-album-00000001',
    sectionId: 'notice',
    title: '相片集示範｜一起留下觀察',
    body: '使用左右按鈕切換照片，點開可放大；編輯貼文可調整順序與封面。這些是測試圖片。',
    photoLayout: 'album',
    color: 'mint',
    attachmentIds: demoPhotos.map((a) => a.id),
  },
  now,
);
const pdfAsset = {
  id: 'e'.repeat(64),
  name: '閱讀模式示範.pdf',
  mime: 'application/pdf',
  size: atob(demoPDF).length,
  ownerSub: teacher.sub,
  status: 'ready',
  source: 'upload',
};
board.assets.push(pdfAsset);
attachmentBytes.set(pdfAsset.id, demoPDF);
core.submitPost(
  board,
  teacher,
  {
    operationId: 'demo-reader-0000001',
    sectionId: 'share',
    title: 'PDF 講義｜點擊放大閱讀',
    body: '兩頁示範文件。點貼文或 PDF 開啟閱讀畫面，可翻頁、縮放，並在右側回應。',
    color: 'white',
    attachmentIds: [pdfAsset.id],
  },
  now,
);
core.submitPost(
  board,
  teacher,
  {
    operationId: 'demo-youtube-00001',
    sectionId: 'notice',
    title: 'YouTube 影片｜點擊放大觀看',
    body: '點縮圖，在放大視窗中播放影片。',
    color: 'white',
    links: ['https://www.youtube.com/watch?v=M7lc1UVf-VE'],
  },
  now,
);
const demoBoardId = /^[a-f0-9]{64}$/.test(demoParams.get('board') || '')
  ? demoParams.get('board')
  : '';
document.body.dataset.board = demoBoardId;
if (demoParams.get('tools') === '1') document.body.dataset.tools = '1';
document.body.dataset.view = demoParams.get('view') || '';
{
  const home = new URL(location.href);
  home.search = '?view=home';
  home.hash = '';
  document.body.dataset.homeUrl = home.href;
}
const demoBoards = new Map([
  ['', { board, joinCode: demoJoinCode, joinRevision: demoJoinRevision }],
]);
try {
  const saved = JSON.parse(sessionStorage.getItem('mypad:demo-boards-v36') || 'null');
  if (saved) {
    for (const [key, value] of saved.boards || []) {
      if (key === '' || /^[a-f0-9]{64}$/.test(key)) {
        core.checkBoard(value.board);
        demoBoards.set(key, value);
      }
    }
    for (const [key, value] of saved.bytes || []) attachmentBytes.set(key, value);
  }
} catch {}
if (demoBoards.has(demoBoardId)) {
  const saved = demoBoards.get(demoBoardId);
  board = saved.board;
  demoJoinCode = saved.joinCode;
  demoJoinRevision = saved.joinRevision;
}
/**
 * persistDemoBoards：保存本機示範看板狀態，不讀寫正式 Google Drive。
 */
function persistDemoBoards() {
  demoBoards.set(demoBoardId, {
    ...demoBoards.get(demoBoardId),
    board,
    joinCode: demoJoinCode,
    joinRevision: demoJoinRevision,
  });
  try {
    sessionStorage.setItem(
      'mypad:demo-boards-v36',
      JSON.stringify({ boards: [...demoBoards], bytes: [...attachmentBytes] }),
    );
  } catch {}
}
const courseJobs = new Map(),
  classroomPreviews = new Map();
const demoClassrooms = [
  { id: '101', name: '六年甲班 · 自然探究', section: '週一第 3 節', state: 'ACTIVE' },
  { id: '202', name: '六年乙班 · 資訊課', section: '週三第 2 節', state: 'ACTIVE' },
  { id: '303', name: '去年的共學班', section: '示範已封存班級', state: 'ARCHIVED' },
];

const demoBoardURL = (id) => {
  const url = new URL(location.href);
  url.search = '';
  url.hash = '';
  if (id) url.searchParams.set('board', id);
  else url.searchParams.set('view', 'board');
  return url.href;
};
window.MYPAD_DEMO = {
  identity,
  toggle() {
    identity = identity === teacher ? student : teacher;
    return identity;
  },
  async dispatch(name, args) {
    // 新增看板操作時，先對照正式端同名 API 的參數和回傳格式。這裡只模擬互動，涉及授權和持久化的行為另行驗證。
    await new Promise((r) => setTimeout(r, 120));
    if (
      demoBoards.get(demoBoardId)?.deleted &&
      !['getBoard', 'listBoards', 'listMyBoards', 'joinMyBoardByCode', 'deleteBoard', 'restoreBoard', 'logout'].includes(name)
    )
      core.fail('BOARD_DELETED', '老師已刪除此看板，目前無法開啟。');
    switch (name) {
      case 'getActivitySchedules':
        return activityScheduleState(board, identity);
      case 'setActivitySchedule':
        setActivitySchedule(board, identity, args[1]);
        persistDemoBoards();
        return {
          saved: true,
          state: activityScheduleState(board, identity),
          board: core.publicBoard(board, identity),
        };
      case 'getPeerReviews':
        return peerReview.peerReviewState(board, identity);
      case 'getStudentPeerReviews':
        return peerReview.studentPeerReviewState(board, identity);
      case 'createPeerReview':
      case 'setPeerReviewOpen':
      case 'submitPeerReview': {
        const r = peerReview[name](board, identity, args[1], new Date().toISOString());
        persistDemoBoards();
        return {
          saved: true,
          activityId: r.activityId || args[1].activityId,
          state: peerReview.peerReviewState(board, identity),
          board: core.publicBoard(board, identity),
        };
      }
      case 'getStudentGroups':
        return groupRoster(board, identity);
      case 'manageStudentGroups': {
        manageGroups(board, identity, args[1]);
        persistDemoBoards();
        return {
          saved: true,
          roster: groupRoster(board, identity),
          board: core.publicBoard(board, identity),
        };
      }
      case 'getClassroomRoster':
        return { connected: true, roster: classroomRoster(board, identity) };
      case 'beginClassroomConnect':
        core.requireTeacher(board, identity);
        return {
          url: 'https://accounts.google.com/o/oauth2/v2/auth?state=demo&prompt=select_account',
        };
      case 'listClassroomCourses':
        core.requireTeacher(board, identity);
        return { courses: demoClassrooms, nextPageToken: null };
      case 'previewClassroomRoster': {
        core.requireTeacher(board, identity);
        const course = demoClassrooms.find((c) => c.id === args[1]);
        if (!course) throw Error('請選擇班級。');
        const snapshotId = crypto.randomUUID().replaceAll('-', '').repeat(2),
          students =
            course.id === '101'
              ? [
                  { classroomId: '1', name: '小安', email: 'student@example.invalid' },
                  { classroomId: '2', name: '小晴', email: 'other@example.invalid' },
                  { classroomId: '3', name: '小宇', email: 'yux@example.invalid' },
                ]
              : [{ classroomId: '4', name: '小海', email: 'hai@example.invalid' }];
        classroomPreviews.set(snapshotId, { id: snapshotId, sub: identity.sub, course, students });
        return { snapshotId, course, students, expiresAt: Date.now() + 600000 };
      }
      case 'importClassroomRoster': {
        const result = mergeClassroomRoster(
          board,
          identity,
          classroomPreviews.get(args[1].snapshotId),
          args[1],
          new Date().toISOString(),
        );
        persistDemoBoards();
        return { saved: true, summary: result.summary, roster: classroomRoster(board, identity) };
      }
      case 'teacherDriveStatus': return {enabled:false,connected:false};
      case 'listPresentations': return [];
      case 'beginPresentation': throw Error('示範模式只提供本機下載，正式部署後才能開放 Drive 分享。');
      case 'preparePresentation': return cloudPresentation(board,identity,args[1]);
      case 'exportTeacherCourse': return teacherSnapshot(board,identity);
      case 'getTeacherCourseFile':
        if (!core.isOwner(board,identity) || args[1]!==board.version) throw Error('課程已變更。');
        return this.dispatch('getCourseFile',[args[0],args[2],args[3]]);
      case 'cancelTeacherCourseImport':
        core.requireTeacher(board,identity);
        courseJobs.delete(args[1]);
        return {cancelled:true};
      case 'exportCourse':
        return JSON.stringify(courseSnapshot(board, identity));
      case 'getCourseFile': {
        core.requireTeacher(board, identity);
        const a = board.assets.find((a) => a.id === args[1]),
          offset = args[2],
          data = attachmentBytes.get(a?.id);
        if (!a || !data) throw Error('示範附件無法讀取。');
        return {
          offset,
          size: a.size,
          base64: btoa(atob(data).slice(offset, offset + CHUNK_BYTES)),
        };
      }
      case 'beginTeacherCourseImport':
      case 'beginCourseImport': {
        core.requireTeacher(board, identity);
        const full = name==='beginTeacherCourseImport', input = full ? JSON.parse(args[1]) : args[1],
          m = full ? validateTeacherCourse(input.manifest) : validateCourse(input.manifest),
          old = demoBoards.get(input.operationId);
        if (old)
          return {
            saved: true,
            boardId: input.operationId,
            title: old.board.title,
            sectionCount: old.board.sections.length,
            postCount: old.board.posts.length,
            joinCode: old.joinCode,
            url: demoBoardURL(input.operationId),
          };
        if (!courseJobs.has(input.operationId))
          courseJobs.set(input.operationId, {
            board: full ? restoreTeacherCourse(m,identity,input.title,new Date().toISOString()) : buildCourseBoard(
              m,
              board,
              identity,
              input.operationId,
              input.title,
              new Date().toISOString(),
            ),
            bytes: new Map(),
          });
        return { saved: false, boardId: input.operationId };
      }
      case 'uploadCourseFile': {
        core.requireTeacher(board, identity);
        const job = courseJobs.get(args[1]),
          key = args[2],
          input = args[3],
          a = job?.board.assets.find((a) => a.courseKey === key);
        if (!a) throw Error('找不到匯入作業。');
        let bytes = job.bytes.get(key) || '';
        if (input && input.offset === bytes.length) {
          bytes += atob(input.base64);
          job.bytes.set(key, bytes);
        }
        if (bytes.length === a.size) {
          if (
            (await fileChecksum(new Blob([Uint8Array.from(bytes, (c) => c.charCodeAt(0))]))) !==
            a.transferMd5
          )
            throw Error('附件檢查失敗。');
          a.status = 'ready';
          attachmentBytes.set(a.id, btoa(bytes));
        }
        return { done: a.status === 'ready', offset: bytes.length, size: a.size };
      }
      case 'finishCourseImport': {
        core.requireTeacher(board, identity);
        const op = args[1],
          job = courseJobs.get(op);
        if (!job || job.board.assets.some((a) => a.status !== 'ready'))
          throw Error('附件尚未完成。');
        let saved = demoBoards.get(op);
        if (!saved) {
          saved = {
            board: job.board,
            joinCode: String(Math.floor(Math.random() * 1000000)).padStart(6, '0'),
            joinRevision: 1,
          };
          demoBoards.set(op, saved);
          persistDemoBoards();
        }
        return {
          saved: true,
          boardId: op,
          title: saved.board.title,
          sectionCount: saved.board.sections.length,
          postCount: saved.board.posts.length,
          joinCode: saved.joinCode,
          url: demoBoardURL(op),
        };
      }
      case 'getCoTeachers':
        return teacherRoster(board, identity);
      case 'setCoTeacher': {
        changeCoTeacher(board, identity, args[1], new Date().toISOString());
        persistDemoBoards();
        return {
          saved: true,
          roster: teacherRoster(board, identity),
          board: core.publicBoard(board, identity),
        };
      }
      case 'createBlankBoard': {
        core.requireTeacher(board, identity);
        const input = args[1],
          old = demoBoards.get(input.operationId);
        if (!old) {
          const copy = createBlankTeachingBoard(board, identity, input, new Date().toISOString());
          demoBoards.set(input.operationId, {
            board: copy,
            joinCode: String(Math.floor(Math.random() * 1000000)).padStart(6, '0'),
            joinRevision: 1,
          });
        }
        const saved = demoBoards.get(input.operationId);
        persistDemoBoards();
        return {
          saved: true,
          boardId: input.operationId,
          title: saved.board.title,
          sectionCount: 1,
          postCount: 0,
          joinCode: saved.joinCode,
          url: demoBoardURL(input.operationId),
        };
      }
      case 'copyBoard': {
        core.requireTeacher(board, identity);
        const input = args[1],
          old = demoBoards.get(input.operationId);
        if (old?.deleted) core.fail('BOARD_DELETED', '副本已刪除。');
        if (!old) {
          const copy = cloneTeachingBoard(board, identity, input, new Date().toISOString());
          for (const a of copy.assets || []) {
            if (attachmentBytes.has(a.copiedFromId))
              attachmentBytes.set(a.id, attachmentBytes.get(a.copiedFromId));
            if (demoUploads.has(a.copiedFromId))
              demoUploads.set(a.id, demoUploads.get(a.copiedFromId));
          }
          let code;
          do {
            code = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
          } while ([...demoBoards.values()].some((v) => v.joinCode === code));
          demoBoards.set(input.operationId, { board: copy, joinCode: code, joinRevision: 1 });
        }
        const saved = demoBoards.get(input.operationId);
        persistDemoBoards();
        return {
          saved: true,
          boardId: input.operationId,
          title: saved.board.title,
          sectionCount: saved.board.sections.length,
          postCount: saved.board.posts.length,
          joinCode: saved.joinCode,
          url: demoBoardURL(input.operationId),
        };
      }
      case 'listBoards':
      case 'listMyBoards': {
        if (name === 'listBoards') core.requireTeacher(board, identity);
        const all = [...demoBoards].filter(([, v]) => core.isTeacher(v.board, identity) ||
          (name === 'listMyBoards' && !v.deleted && core.memberOf(v.board, identity)?.status === 'active'))
          .map(([id, v]) => ({
          id,
          title: v.board.title,
          description: v.board.description,
          isOwner: core.isOwner(v.board, identity),
          canManage: core.isTeacher(v.board, identity),
          role: core.isTeacher(v.board, identity) ? 'teacher' : 'student',
          createdAt: v.board.createdAt,
          ...core.boardContentCounts(v.board, identity),
          appearance: core.publicAppearance(v.board),
          url: demoBoardURL(id),
          revision: v.managementRevision || 1,
          deleted: !!v.deleted,
        }));
        return {
          canCreate: all.some((v) => v.canManage),
          identity,
          currentId: demoBoardId,
          boards: all.filter((v) => !v.deleted),
          deletedBoards: all.filter((v) => v.deleted),
        };
      }
      case 'deleteBoard':
      case 'restoreBoard': {
        core.requireTeacher(board, identity);
        const input = args[1],
          v = demoBoards.get(input.boardId),
          deleting = name === 'deleteBoard';
        if (!v) core.fail('BOARD_NOT_FOUND', '看板不存在。');
        const revision = v.managementRevision || 1;
        if (v.lastManagementId !== input.operationId) {
          if (
            revision !== input.baseRevision ||
            v.board.title !== input.expectedTitle ||
            !!v.deleted === deleting
          )
            core.fail('BOARD_STATE_CONFLICT', '看板狀態或名稱已變更。');
          v.deleted = deleting;
          v.managementRevision = revision + 1;
          v.lastManagementId = input.operationId;
        }
        return {
          saved: true,
          boardId: input.boardId,
          deleted: !!v.deleted,
          revision: v.managementRevision,
        };
      }
      case 'joinMyBoardByCode': {
        const code = String(args[1] || '').trim();
        const matches = [...demoBoards].filter(([, v]) => !v.deleted && v.joinCode === code);
        if (!/^\d{6}$/.test(code) || matches.length !== 1)
          core.fail('JOIN_CODE', '請輸入老師提供的 6 位數字班級代碼。');
        const [id, target] = matches[0];
        const joined = core.joinBoard(target.board, identity, new Date().toISOString());
        return {saved:true, alreadyJoined:!joined, boardId:id, title:target.board.title};
      }
      case 'joinClass':
        if (identity !== teacher && String(args[1]).trim() !== demoJoinCode)
          core.fail('JOIN_CODE', '請輸入老師提供的 6 位數字班級代碼。');
        core.joinBoard(board, identity, new Date().toISOString());
        return true;
      case 'getStickyBoard':
        return sticky.publicStickyBoard(board, identity, args[1]);
      case 'getStudentStickyBoard':
        return sticky.publicStickyBoard(board, identity, args[1], true);
      case 'saveWallInk':
        return core.saveWallInk(board, identity, args[1]);
      case 'saveStickyNote': {
        sticky.mutateStickyNote(board, identity, args[1], new Date().toISOString());
        return {
          saved: true,
          whiteboard: sticky.publicStickyBoard(board, identity, args[1].postId),
        };
      }
      case 'getStudentBoard':
        return core.publicStudentBoard(board, identity);
      case 'getStudentWordCloud':
        return cloud.publicStudentWordCloud(board, identity, args[1]);
      case 'getWordCloud':
        return cloud.publicWordCloud(board, identity, args[1]);
      case 'createWordCloud':
      case 'submitWordCloud':
      case 'queueWordCloud':
      case 'setWordCloudOpen':
      case 'updateWordCloudTitle':
      case 'clearWordCloudResults': {
        const r = cloud[name === 'queueWordCloud' ? 'submitWordCloud' : name](board, identity, args[1], new Date().toISOString());
        return {
          saved: true,
          activity: cloud.publicWordCloud(board, identity, r.activity.id),
          version: board.version,
        };
      }
      case 'getBoardCardBackground':
      case 'getMyBoardBackground': {
        const b = demoBoards.get(args[1])?.board;
        if (!b) core.fail('NOT_FOUND', '找不到看板');
        if (name === 'getMyBoardBackground') core.requireMember(b, identity);
        else core.requireTeacher(b, identity);
        if (demoBoards.get(args[1]).deleted) core.fail('NOT_FOUND', '看板已刪除');
        const a = core.backgroundAsset(b);
        if (!a || a.id !== args[2]) core.fail('NOT_FOUND', '找不到背景');
        return { mime: a.mime, base64: attachmentBytes.get(a.id) };
      }
      case 'getShareInfo':
        return { url: demoBoardURL(demoBoardId) };
      case 'getEmbedBoard':
        return shareSnapshot(core.publicBoard(board, identity));
      case 'getBoard': {
        if (demoBoards.get(demoBoardId)?.deleted)
          return {
            deleted: true,
            role: identity === teacher ? 'teacher' : 'student',
            version: 0,
            title: '看板已刪除',
            sections: [],
            posts: [],
          };
        core.requireMember(board, identity);
        if (core.boardUnchanged(board, args[1]))
          return {
            notModified: true,
            version: board.version,
            ...(identity === teacher
              ? { joinCode: demoJoinCode, joinCodeRevision: demoJoinRevision }
              : {}),
          };
        const b = core.publicBoard(board, identity);
        if (identity === teacher) {
          b.joinCode = demoJoinCode;
          b.joinCodeRevision = demoJoinRevision;
          b.driveUrl = '#preview-only';
        }
        return b;
      }
      case 'regenerateJoinCode': {
        core.requireTeacher(board, identity);
        const input = args[1],
          previous = demoJoinOperations.get(input.operationId);
        if (previous !== undefined) {
          if (previous !== input.baseRevision)
            throw { code: 'OPERATION_CONFLICT', message: '重試操作不一致。' };
        } else {
          if (input.baseRevision !== demoJoinRevision)
            throw { code: 'JOIN_CODE_CONFLICT', message: '其他視窗已更換班級代碼。' };
          let next;
          do {
            next = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
          } while (next === demoJoinCode);
          demoJoinCode = next;
          demoJoinRevision++;
          demoJoinOperations.set(input.operationId, input.baseRevision);
        }
        return { saved: true, joinCode: demoJoinCode, joinCodeRevision: demoJoinRevision };
      }
      case 'addSection': {
        const r = core.addSection(board, identity, args[1]);
        return { saved: true, section: r.section, version: board.version, board: core.publicBoard(board, identity) };
      }
      case 'manageSection': {
        core.manageSection(board, identity, args[1], new Date().toISOString());
        return { saved: true, board: core.publicBoard(board, identity) };
      }
      case 'copyItem': {
        const r = copyItem(board, identity, args[1], new Date().toISOString());
        for (const a of board.assets || [])
          if (a.copiedFromId && !attachmentBytes.has(a.id))
            attachmentBytes.set(a.id, attachmentBytes.get(a.copiedFromId));
        return { saved: true, result: r, board: core.publicBoard(board, identity) };
      }
      case 'setBoardAppearance': {
        core.setBoardAppearance(board, identity, args[1]);
        return { saved: true, board: core.publicBoard(board, identity) };
      }
      case 'uploadBoardBackground': {
        core.requireTeacher(board, identity);
        const a = args[1],
          meta = core.validateBackground(
            a,
            Array.from(atob(a.base64), (c) => c.charCodeAt(0)),
          );
        board.assets = board.assets || [];
        if (!board.assets.some((x) => x.id === a.id))
          board.assets.push({
            ...meta,
            ownerSub: identity.sub,
            status: 'ready',
            source: 'background',
          });
        attachmentBytes.set(a.id, a.base64);
        return meta;
      }
      case 'getBoardBackground': {
        core.requireMember(board, identity);
        const a = core.backgroundAsset(board);
        if (!a || a.id !== args[1]) throw { code: 'NOT_FOUND', message: '背景圖片已變更。' };
        return { ...core.publicAsset(a), base64: attachmentBytes.get(a.id) };
      }
      case 'setBoardSetting': {
        core.setBoardSetting(board, identity, args[1]);
        return { saved: true, board: core.publicBoard(board, identity) };
      }
      case 'movePost': {
        core.movePost(board, identity, args[1]);
        return { saved: true, board: core.publicBoard(board, identity) };
      }
      case 'setPostHighlight':
      case 'setPostLike':
      case 'setCommentLike':
      case 'addComment':
      case 'deleteComment':
      case 'restoreComment':
      case 'updateComment': {
        core[name](board, identity, args[1], new Date().toISOString());
        return { saved: true, board: core.publicBoard(board, identity) };
      }
      case 'learningAssessment':
        if(args[1]?.action==='model')throw Error('離線示範不連線到模型。');
        return learning(board,identity,args[1]);
      case 'getParticipation':
        return getParticipation(board, identity);
      case 'getLotteryState':
        return lottery.getLotteryState(board, identity);
      case 'saveLotterySettings':
      case 'resetLotteryRound':
      case 'drawLottery': {
        const r = lottery[name](board, identity, args[1], new Date().toISOString());
        return {
          saved: true,
          state: lottery.getLotteryState(board, identity),
          result: r.result || null,
        };
      }
      // 示範版只試用匯入與撤回，不提供外部金鑰，也不連線至 AI 服務。
      case 'aiAssistant': {
        const input = args[1];
        if (!['status', 'publish', 'undo'].includes(input?.action))
          core.fail('DEMO_ONLY', '示範頁只提供貼文匯入、預覽及撤回。');
        const result = teacherAi(board, identity, input, {
          id: demoBoardId, endpoint: '', get: () => null,
          hash: value => sha256.create().update(value, 'utf8').digest().toHex(),
          random: () => crypto.randomUUID().replaceAll('-', ''),
        });
        if (input.action !== 'status') persistDemoBoards();
        return result;
      }
      case 'submitPost': {
        const r = core.submitPost(board, identity, args[1], new Date().toISOString());
        return { id: r.post.id, status: r.post.status, saved: true };
      }
      case 'castVote': {
        const r = core.castVote(board, identity, args[1]);
        return {
          saved: true,
          postId: r.post.id,
          poll: core.publicPoll(r.post, identity),
          version: board.version,
        };
      }
      case 'beginAttachmentUpload': {
        core.assertCanPost(board, identity);
        const meta = core.fileMetadata(args[1]);
        let a = board.assets.find((a) => a.id === meta.id);
        if (!a) {
          a = { ...meta, ownerSub: identity.sub, status: 'uploading', source: 'upload' };
          board.assets.push(a);
          demoUploads.set(a.id, { offset: 0, chunks: new Map() });
        }
        if (a.ownerSub !== identity.sub) throw Error('無法上傳這個附件。');
        const u = demoUploads.get(a.id);
        return {
          done: a.status === 'ready',
          offset: u.offset,
          size: a.size,
          asset: a.status === 'ready' ? core.publicAsset(a) : undefined,
        };
      }
      case 'uploadAttachmentChunk': {
        core.assertCanPost(board, identity);
        const { id, offset, base64 } = args[1],
          a = board.assets.find((a) => a.id === id && a.ownerSub === identity.sub),
          u = demoUploads.get(id);
        if (!a || !u) throw Error('附件不存在。');
        if (offset === u.offset && a.status !== 'ready') {
          u.chunks.set(offset, base64);
          u.offset += atob(base64).length;
          if (u.offset === a.size) a.status = 'ready';
        }
        return {
          done: a.status === 'ready',
          offset: u.offset,
          size: a.size,
          asset: a.status === 'ready' ? core.publicAsset(a) : undefined,
        };
      }
      case 'uploadAttachment': {
        const a = args[1],
          meta = core.fileMetadata({ ...a, size: atob(a.base64).length });
        board.assets = board.assets || [];
        const old = board.assets.find((x) => x.id === meta.id);
        if (!old)
          board.assets.push({
            ...meta,
            ownerSub: identity.sub,
            status: 'ready',
            source: a.source || 'upload',
          });
        attachmentBytes.set(meta.id, a.base64);
        return meta;
      }
      case 'beginDriveImport':
      case 'importDriveAttachment': {
        const a = {
          id: args[1].id,
          name: '示範講義.pdf',
          mime: 'application/pdf',
          size: 100,
          ownerSub: identity.sub,
          status: 'ready',
          source: 'drive',
        };
        board.assets = board.assets || [];
        board.assets.push(a);
        attachmentBytes.set(a.id, btoa('%PDF-1.4\n% MyPad demonstration only\n%%EOF'));
        return name === 'beginDriveImport'
          ? { done: true, asset: core.publicAsset(a) }
          : core.publicAsset(a);
      }
      // 示範頁沒有 Apps Script；公開範例只展示卡片，不宣稱已連接正式 Drive。
      case 'getLinkPreview': {
        if (String(args[2]).startsWith('https://arcade.padlet.com/game/BKQWx10EjZ'))
          return { title: 'The Legend of Zelda: The Lost Family Quest | Arcade', description: '讓學習像玩遊戲一樣有趣。', image: 'https://arcade.padlet.com/open-graph/social-preview-image.png?hashid=BKQWx10EjZ&key=social-preview-image-v4' };
        return {};
      }
      case 'getAttachmentThumbnail': return {};
      case 'getAttachment': {
        const p = board.posts.find((p) => p.id === args[1]);
        if (!p || !core.canReadPost(board, identity, p)) throw { message: '無法讀取附件。' };
        const a = board.assets.find((a) => a.id === args[2] && a.postId === p.id);
        if (!a) throw { message: '找不到附件。' };
        if (demoUploads.has(a.id)) return { ...core.publicAsset(a), chunked: true };
        return { ...core.publicAsset(a), base64: attachmentBytes.get(a.id) };
      }
      case 'getAttachmentChunk': {
        const p = board.posts.find((p) => p.id === args[1]);
        if (!p || !core.canReadPost(board, identity, p)) throw Error('無法讀取附件。');
        const a = board.assets.find((a) => a.id === args[2] && a.postId === p.id),
          u = demoUploads.get(a?.id);
        if (!a || !u) throw Error('附件不存在。');
        return { offset: args[3], size: a.size, base64: u.chunks.get(args[3]) };
      }
      case 'updatePost':
      case 'deletePost':
      case 'restorePost': {
        const r = core[name](board, identity, args[1], new Date().toISOString());
        return {
          id: r.post.id,
          status: r.post.status,
          revision: core.postRevision(r.post),
          deleted: !!r.post.deletedAt,
          saved: true,
        };
      }
      case 'moderatePost':
        return core.moderate(board, identity, args[1], args[2], args[3]);
      case 'lockBoard':
        return core.setLocked(board, identity, args[1]);
      case 'setModeration': {
        core.setModeration(board, identity, args[1], args[2]);
        return {
          saved: true,
          moderationRequired: core.requiresModeration(board),
          moderationRevision: core.moderationRevision(board),
        };
      }
      case 'exportBoard':
        return JSON.stringify(board, null, 2);
      case 'logout':
        return true;
      default:
        throw { message: '這個操作需要正式 Google 部署；目前是離線示範。' };
    }
  },
};
window.MYPAD_DEMO.call = async (name, args) => {
  try {
    return await window.MYPAD_DEMO.dispatch(name, args);
  } finally {
    persistDemoBoards();
  }
};
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('driveLink').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('message').hidden = false;
    document.getElementById('message').textContent = '這是本機預覽，沒有建立 Google Drive 資料夾。';
  });
});
