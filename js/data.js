/* ==========================================================================
   Beyond the Degree — Central Data Store (js/data.js)
   Verified Public Survey Dataset (N=20)
   ========================================================================== */

const projectData = {
  statistics: {
    responses: 20,
    interviews: 7,
    sources: 26,
    countries: 4
  },

  charts: {
    // Chart 1: Ranked First-Job Hiring Factors (% selecting)
    hiringFactors: {
      labels: [
        'Qualifications',
        'Communication',
        'Digital Skills',
        'Networking',
        'Problem Solving',
        'Internships',
        'Adaptability'
      ],
      values: [90, 75, 35, 35, 20, 20, 15]
    },

    // Chart 2: Radar Chart of Lacking Skills in Young Jobseekers (% selection)
    skillsGap: {
      labels: [
        'Professional Behaviour',
        'Communication',
        'Adaptability',
        'Teamwork',
        'Work Experience',
        'Technical Skills'
      ],
      values: [65, 60, 55, 35, 30, 25]
    },

    // Chart 3: Side-by-Side Importance (Practical vs Academic)
    academicVsPractical: {
      labels: ['Critical (5/5)', 'High (4/5)', 'Moderate (3/5)', 'Low (1-2/5)'],
      practical: [65, 15, 20, 0],
      academic: [30, 40, 25, 5]
    },

    // Chart 4: AI Employment Disruption Expectations
    aiDisruption: {
      labels: ['High Change (4/5)', 'Transformational (5/5)', 'Moderate (3/5)', 'Minimal (1/5)'],
      values: [45, 30, 20, 5],
      colors: ['#0f172a', '#3b82f6', '#d97706', '#94a3b8']
    },

    // Chart 5: Systemic & Social Pressures (% rating 4 or 5 out of 5)
    socialPressures: {
      labels: ['Family Expectations', 'Exam Mark Priority', 'Vocational Career Stigma'],
      highPressureValues: [65, 60, 50],
      moderateValues: [25, 40, 40]
    }
  },

  meta: {
    institution: "SVKM JV Parekh International School",
    course: "IGCSE GP (0457)",
    team: "Team 11"
  }
};

window.projectData = projectData;