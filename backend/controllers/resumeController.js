const fs = require('fs');
const pdfParse = require('pdf-parse');

const predefinedSkills = [
  'javascript', 'python', 'java', 'c++', 'react', 'node.js', 'node', 'express',
  'mongodb', 'sql', 'mysql', 'postgresql', 'docker', 'kubernetes', 'aws',
  'azure', 'gcp', 'html', 'css', 'tailwind', 'typescript', 'git', 'agile',
  'machine learning', 'nlp', 'data structures', 'algorithms', 'redux',
  'graphql', 'rest', 'linux', 'firebase', 'flutter', 'django', 'spring', 'angular', 'vue'
];

exports.analyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { jobDescription } = req.body;

    // Read and parse the PDF (pdf-parse v1 simple API)
    const dataBuffer = fs.readFileSync(req.file.path);
    const data = await pdfParse(dataBuffer);
    const resumeText = data.text.toLowerCase();

    // Extract matching skills from resume text
    const extractedSkills = predefinedSkills.filter(skill =>
      resumeText.includes(skill.toLowerCase())
    );

    let matchPercentage = 0;
    let missingSkills = [];
    let suggestions = [];

    if (jobDescription) {
      const jdText = jobDescription.toLowerCase();
      const jdSkills = predefinedSkills.filter(skill =>
        jdText.includes(skill.toLowerCase())
      );

      const matched = jdSkills.filter(skill => extractedSkills.includes(skill));
      missingSkills = jdSkills.filter(skill => !extractedSkills.includes(skill));

      matchPercentage = jdSkills.length > 0
        ? Math.round((matched.length / jdSkills.length) * 100)
        : 50;

      if (matchPercentage < 50) {
        suggestions.push('Consider adding more relevant keywords from the job description.');
      }
      if (missingSkills.length > 0) {
        suggestions.push(`Try to acquire or list these skills: ${missingSkills.join(', ')}`);
      }
      if (extractedSkills.length === 0) {
        suggestions.push('Make sure your resume clearly lists your technical skills.');
      }
    }

    // Clean up temp file
    fs.unlink(req.file.path, () => {});

    res.json({
      skills: extractedSkills,
      matchPercentage,
      missingSkills,
      suggestions,
      resumeUrl: `/uploads/${req.file.filename}`
    });

  } catch (error) {
    console.error('Resume analyze error:', error.message);
    res.status(500).json({
      message: 'Error analyzing resume. Please upload a valid PDF file.',
      error: error.message
    });
  }
};
