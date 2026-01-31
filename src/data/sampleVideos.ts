import type { Video, InteractiveNode } from '@/types';

// Sample TED Talk videos with interactive learning nodes
export const sampleVideos: Video[] = [
  {
    id: 'video-1',
    title: 'The Power of Vulnerability',
    description:
      'Brené Brown studies human connection -- our ability to empathize, belong, love. In this talk, she shares a deep insight from her research.',
    url: 'https://www.youtube.com/watch?v=iCvmsMzlF7o',
    thumbnailUrl: 'https://img.youtube.com/vi/iCvmsMzlF7o/maxresdefault.jpg',
    duration: 1221, // 20:21
    speaker: 'Brené Brown',
    tags: ['psychology', 'vulnerability', 'courage', 'connection'],
    nodes: [
      {
        id: 'node-1-1',
        videoId: 'video-1',
        timestamp: 180, // 3 minutes
        title: 'Understanding Vulnerability',
        description: 'Reflect on what vulnerability means to you',
        isRequired: true,
        activity: {
          id: 'activity-1-1',
          type: 'reflection',
          config: {
            type: 'reflection',
            prompt:
              'Brené Brown mentions that vulnerability is the birthplace of joy, creativity, and belonging. What does vulnerability mean to you personally?',
            minWords: 50,
            guidingQuestions: [
              'When was a time you felt vulnerable?',
              'How did that experience affect you?',
              'What connection do you see between vulnerability and strength?',
            ],
            useAIFeedback: true,
          },
        },
      },
      {
        id: 'node-1-2',
        videoId: 'video-1',
        timestamp: 480, // 8 minutes
        title: 'Wholehearted Living Quiz',
        description: 'Test your understanding of wholehearted living',
        isRequired: true,
        activity: {
          id: 'activity-1-2',
          type: 'quiz',
          config: {
            type: 'quiz',
            questions: [
              {
                id: 'q1',
                question:
                  'According to Brené Brown, what do people with a strong sense of worthiness have in common?',
                options: [
                  'They are more successful in their careers',
                  'They embrace vulnerability',
                  'They avoid difficult situations',
                  'They have more friends',
                ],
                correctAnswer: 1,
                explanation:
                  'Brown found that wholehearted people fully embrace vulnerability as a necessary part of life.',
              },
              {
                id: 'q2',
                question: 'What does Brown describe as the "birthplace" of joy and creativity?',
                options: [
                  'Success',
                  'Education',
                  'Vulnerability',
                  'Confidence',
                ],
                correctAnswer: 2,
                explanation:
                  'Brown argues that vulnerability is where joy, creativity, belonging, and love are born.',
              },
            ],
            passingScore: 50,
            showFeedback: true,
          },
        },
      },
      {
        id: 'node-1-3',
        videoId: 'video-1',
        timestamp: 900, // 15 minutes
        title: 'Discuss Shame and Empathy',
        description: 'Have an AI-guided discussion about shame and empathy',
        isRequired: false,
        activity: {
          id: 'activity-1-3',
          type: 'discussion',
          config: {
            type: 'discussion',
            prompt:
              "Let's explore the relationship between shame and empathy that Brené Brown discusses.",
            systemContext:
              'The student is learning about vulnerability and shame resilience. Guide them to understand how empathy is the antidote to shame.',
            suggestedTopics: [
              'How does shame affect our willingness to be vulnerable?',
              'What role does empathy play in connection?',
              'How can we practice shame resilience?',
            ],
            minExchanges: 3,
            aiPersonality: 'socratic',
          },
        },
      },
    ],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'video-2',
    title: 'How Great Leaders Inspire Action',
    description:
      'Simon Sinek presents a simple but powerful model for inspirational leadership -- starting with a golden circle and the question: "Why?"',
    url: 'https://www.youtube.com/watch?v=qp0HIF3SfI4',
    thumbnailUrl: 'https://img.youtube.com/vi/qp0HIF3SfI4/maxresdefault.jpg',
    duration: 1097, // 18:17
    speaker: 'Simon Sinek',
    tags: ['leadership', 'inspiration', 'business', 'motivation'],
    nodes: [
      {
        id: 'node-2-1',
        videoId: 'video-2',
        timestamp: 120,
        title: 'The Golden Circle',
        description: 'Test your understanding of the Golden Circle concept',
        isRequired: true,
        activity: {
          id: 'activity-2-1',
          type: 'quiz',
          config: {
            type: 'quiz',
            questions: [
              {
                id: 'q1',
                question: 'What are the three parts of the Golden Circle from outside to inside?',
                options: [
                  'Why, How, What',
                  'What, How, Why',
                  'How, What, Why',
                  'What, Why, How',
                ],
                correctAnswer: 1,
                explanation:
                  'The Golden Circle goes from What (outer) to How (middle) to Why (inner core).',
              },
              {
                id: 'q2',
                question:
                  'According to Sinek, what do most companies communicate first?',
                options: ['Why', 'How', 'What', 'Who'],
                correctAnswer: 2,
                explanation:
                  'Most companies start with "what" they do, but inspiring leaders start with "why."',
              },
            ],
            passingScore: 50,
            showFeedback: true,
          },
        },
      },
      {
        id: 'node-2-2',
        videoId: 'video-2',
        timestamp: 420,
        title: 'Share Your Why',
        description: 'Practice articulating your personal "why"',
        isRequired: true,
        activity: {
          id: 'activity-2-2',
          type: 'speech',
          config: {
            type: 'speech',
            prompt:
              'In your own words, describe your personal "why" - what drives you and gives you purpose?',
            expectedKeywords: ['purpose', 'believe', 'passion', 'motivation'],
            minDuration: 30,
            useAIAnalysis: true,
            language: 'en-US',
          },
        },
      },
      {
        id: 'node-2-3',
        videoId: 'video-2',
        timestamp: 780,
        title: 'Gesture Response',
        description: 'Show your engagement with a gesture',
        isRequired: false,
        activity: {
          id: 'activity-2-3',
          type: 'gesture',
          config: {
            type: 'gesture',
            instruction:
              'Show a thumbs up if you feel inspired by this talk, or raise your hand if you have a question!',
            targetGestures: [
              {
                id: 'g1',
                name: 'Thumbs Up',
                description: 'Show a thumbs up to indicate you feel inspired',
                gestureType: 'thumbs_up',
                holdDuration: 2,
              },
              {
                id: 'g2',
                name: 'Raise Hand',
                description: 'Raise your hand if you have a question',
                gestureType: 'raise_hand',
                holdDuration: 2,
              },
            ],
            timeLimit: 30,
            showGuidance: true,
          },
        },
      },
    ],
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-20'),
  },
  {
    id: 'video-3',
    title: 'Do Schools Kill Creativity?',
    description:
      'Sir Ken Robinson makes an entertaining and profoundly moving case for creating an education system that nurtures creativity.',
    url: 'https://www.youtube.com/watch?v=iG9CE55wbtY',
    thumbnailUrl: 'https://img.youtube.com/vi/iG9CE55wbtY/maxresdefault.jpg',
    duration: 1163, // 19:23
    speaker: 'Sir Ken Robinson',
    tags: ['education', 'creativity', 'learning', 'schools'],
    nodes: [
      {
        id: 'node-3-1',
        videoId: 'video-3',
        timestamp: 300,
        title: 'Creativity in Education',
        description: 'Discuss the role of creativity in education',
        isRequired: true,
        activity: {
          id: 'activity-3-1',
          type: 'discussion',
          config: {
            type: 'discussion',
            prompt:
              "Let's discuss Sir Ken Robinson's argument that schools may be limiting creativity.",
            systemContext:
              'The student is exploring ideas about education and creativity. Encourage critical thinking about both traditional and alternative educational approaches.',
            suggestedTopics: [
              'Do you think schools prioritize some subjects over others?',
              'How was creativity encouraged or discouraged in your education?',
              'What would an ideal education system look like?',
            ],
            minExchanges: 4,
            aiPersonality: 'challenging',
          },
        },
      },
      {
        id: 'node-3-2',
        videoId: 'video-3',
        timestamp: 660,
        title: 'Reflect on Your Creative Journey',
        description: 'Write about your own creative experiences',
        isRequired: true,
        activity: {
          id: 'activity-3-2',
          type: 'reflection',
          config: {
            type: 'reflection',
            prompt:
              'Reflect on a time when you felt most creative. What conditions allowed that creativity to flourish?',
            minWords: 75,
            guidingQuestions: [
              'What were you doing when you felt most creative?',
              'What environment or conditions supported your creativity?',
              'Were there any obstacles to your creativity, and how did you overcome them?',
            ],
            useAIFeedback: true,
          },
        },
      },
    ],
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-25'),
  },
];

// Helper function to get a video by ID
export const getVideoById = (id: string): Video | undefined => {
  return sampleVideos.find((video) => video.id === id);
};

// Helper function to get videos by tag
export const getVideosByTag = (tag: string): Video[] => {
  return sampleVideos.filter((video) =>
    video.tags.some((t) => t.toLowerCase().includes(tag.toLowerCase()))
  );
};

// Helper function to search videos
export const searchVideos = (query: string): Video[] => {
  const lowercaseQuery = query.toLowerCase();
  return sampleVideos.filter(
    (video) =>
      video.title.toLowerCase().includes(lowercaseQuery) ||
      video.description.toLowerCase().includes(lowercaseQuery) ||
      video.speaker.toLowerCase().includes(lowercaseQuery) ||
      video.tags.some((tag) => tag.toLowerCase().includes(lowercaseQuery))
  );
};
