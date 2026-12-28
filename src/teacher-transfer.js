import { publicBoard, isOwner, teacherEmail, fail } from './core.js';
import { TEACHER_COURSE_FORMAT, validateTeacherCourse, portableTeacherBoard } from './teacher-course.js';
import { groupRoster } from './groups.js';
import { peerReviewState } from './peer-review.js';
import { getLotteryState } from './lottery.js';
import { activityScheduleState } from './activity-schedule.js';
import { publicWordCloud } from './word-cloud.js';

export function teacherSnapshot(board,identity) {
    if(!isOwner(board,identity)) fail('FORBIDDEN','只限原擁有者匯出。');
    const ids = new Set(board.posts.flatMap(p => (p.attachments || []).map(f => f.id)));
    if (board.backgroundId) ids.add(board.backgroundId);
    const files = [...ids].map((id,i) => {
      const f = (board.assets || []).find(a => a.id === id && a.status === 'ready');
      if (!f) fail('COURSE_FILE','附件尚未保存完整。');
      return {assetId:id,key:'f'+i,name:f.name,size:f.size,mime:f.mime,source:['background','drive'].includes(f.source) ? f.source : 'upload',
        postId:f.postId || null,ownerSub:f.ownerSub,backgroundTeacher:f.backgroundTeacher === true,md5:'0'.repeat(32)};
    });
    const manifest = validateTeacherCourse({version:1,format:TEACHER_COURSE_FORMAT,
      board:portableTeacherBoard(board),files});
    return JSON.stringify({version:board.version, manifest, references:files.map(({assetId}) => ({assetId}))});
}
export function restoreTeacherCourse(manifest, identity, title, now) {
  const fresh = {...manifest.board, title, ownerSub:identity.sub, ownerName:identity.name || '',
    ownerEmail:teacherEmail(identity), version:1, coTeachers:[], teacherRevision:1};
  fresh.assets = manifest.files.map(f => ({id:f.assetId,name:f.name,mime:f.mime,size:f.size,
    source:['background','drive'].includes(f.source) ? f.source : 'upload',ownerSub:f.ownerSub,postId:f.postId || undefined,backgroundTeacher:f.source === 'background',
    status:'awaiting',createdAt:now,courseKey:f.key,transferMd5:f.md5}));
  try {
    publicBoard(fresh,identity);
    groupRoster(fresh,identity);
    peerReviewState(fresh,identity);
    getLotteryState(fresh,identity);
    activityScheduleState(fresh,identity);
    for (const a of fresh.wordClouds || []) publicWordCloud(fresh,identity,a.id);
  } catch (error) {
    fail('TRANSFER_FORMAT','課程或活動格式不完整，請從原看板重新匯出。');
  }
  return fresh;
}
