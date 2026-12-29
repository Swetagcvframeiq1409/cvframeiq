window.FEATURES = {
  // false hides draft notices
  SHOW_DRAFT: window.SITE_FLAGS?.SHOW_DRAFTS === true,
  pillars: [
    {
      title: 'Computer Vision for Industry',
      summary: 'AI-powered defect detection, production line monitoring, and quality inspection built for Indian manufacturing.',
      useCases: [
        'Automated Quality Inspection',
        'Defect Detection & Classification',
        'Production Line Monitoring',
        'Safety & Compliance AI',
        'Predictive Maintenance'
      ],
      confirmed: true
    },
    {
      title: 'Smart Agriculture (BeejHealth)',
      summary: 'BeejHealth is an AI crop health advisory for Indian agriculture. Farmers can photograph crops for disease, pest, and nutrient insights.',
      useCases: ['Crop Disease Detection', 'Pest & Nutrient Analysis'],
      confirmed: true
    },
    {
      title: 'Security & Surveillance AI',
      summary: 'Computer vision for threat detection, access control, and perimeter monitoring.',
      useCases: [
        'Threat Detection',
        'Access Control',
        'Anomaly & Intrusion Alerts',
        'Crowd Analytics & Safety'
      ],
      confirmed: true
    },
    {
      title: 'Next-Gen AI Vision Agents',
      summary: 'Autonomous AI agents combining vision intelligence with decision-making, self-learning systems that adapt with your business.',
      useCases: [
        'Autonomous Vision Systems',
        'Multi-Modal AI (Vision + NLP)',
        'Self-Optimizing Pipelines',
        'Intelligent Workflow Automation',
        'Custom Agent Development'
      ],
      confirmed: true
    }
  ],
  related: [
    { label: 'AI Store', description: 'Browse products and use cases.', href: 'ai-store.html' },
    { label: 'Sectors', description: 'Explore industry applications.', href: 'pages/sectors/manufacturing.html' },
    { label: 'Playground', description: 'Playground uses demo data.', href: 'playground.html' }
  ]
};
