const consultationGuides = new Map([
  ['study', {
    title: 'Studying in Canada',
    prompts: [
      'What should I prepare for my school and intended start date?',
      'What can I do while I’m waiting on an admission decision?',
      'Which dates should I track if I already have a study permit?',
    ],
  }],
  ['work', {
    title: 'Working in Canada',
    prompts: [
      'Which work permit options should we discuss for the job I have in mind?',
      'What information might I need from my employer?',
      'What dates matter if I already hold a permit?',
    ],
  }],
  ['settle', {
    title: 'Making Canada home',
    prompts: [
      'What should I bring about my education and work experience?',
      'Which permanent residence pathways should we discuss?',
      'What should I check before booking a language test or requesting records?',
    ],
  }],
  ['family', {
    title: 'Sponsoring family',
    prompts: [
      'Which sponsorship services should we discuss for my relationship?',
      'What should I bring about where we live and our plans?',
      'Are there any dates or prior applications we should review first?',
    ],
  }],
  ['visit', {
    title: 'Visiting Canada',
    prompts: [
      'What should I bring about the purpose and timing of my visit?',
      'What information might be useful from someone hosting me?',
      'What should we discuss if my parent or grandparent wants to visit?',
    ],
  }],
  ['status', {
    title: 'Restoring my status',
    prompts: [
      'Which dates and notices should we review first?',
      'What should I bring about my previous permit or application?',
      'What questions should I ask about my situation while I decide on next steps?',
    ],
  }],
]);
