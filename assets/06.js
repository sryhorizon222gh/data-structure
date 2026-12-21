(function (D, course) {
  "use strict";
  D.chapters[6] = course[5].lessons.map(entry =>
    D.ch06[entry.id] ?? D.v3Lesson({...entry, lead: '本节课文待补充。'}));
})(globalThis.DS, globalThis.COURSE);
