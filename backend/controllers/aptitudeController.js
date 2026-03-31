import { Company } from '../models/Company.js';
import { Question } from '../models/Question.js';
import { User } from '../models/User.js';

export const getCompanies = async (req, res) => {
  try {
    const companies = await Company.find();
    if (companies.length === 0) {
      // Return default list if database is empty
      const defaultCompanies = [
        { _id: '1', name: 'TCS' },
        { _id: '2', name: 'Infosys' },
        { _id: '3', name: 'Google' },
        { _id: '4', name: 'Amazon' },
        { _id: '5', name: 'Microsoft' }
      ];
      return res.json(defaultCompanies);
    }
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getQuestions = async (req, res) => {
  try {
    const { company } = req.query;
    let questions = [];

    // Ideally, match by category/company. For mock data, we return generic questions:
    questions = [
      {
        _id: 'q1',
        category: 'Quantitative',
        question: 'A train 125 m long passes a man, running at 5 km/hr in the same direction in which the train is going, in 10 seconds. The speed of the train is:',
        options: ['45 km/hr', '50 km/hr', '54 km/hr', '55 km/hr'],
        correctAnswer: 1,
        explanation: 'Relative speed = (125 / 10) m/sec = 12.5 x (18/5) km/hr = 45 km/hr. Speed of train = 45 + 5 = 50 km/hr.'
      },
      {
        _id: 'q2',
        category: 'Logical',
        question: 'Look at this series: 2, 1, (1/2), (1/4), ... What number should come next?',
        options: ['(1/3)', '(1/8)', '(2/8)', '(1/16)'],
        correctAnswer: 1,
        explanation: 'This is a simple division series; each number is one-half of the previous number.'
      },
      {
        _id: 'q3',
        category: 'Verbal',
        question: 'Choose the word which is the exact OPPOSITE of the given words: ENORMOUS',
        options: ['Soft', 'Average', 'Tiny', 'Weak'],
        correctAnswer: 2,
        explanation: 'Enormous means very large, so tiny is its opposite.'
      }
    ];

    res.json({ questions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const submitQuiz = async (req, res) => {
  try {
    const { score } = req.body;
    // Update user progress if needed
    const user = await User.findById(req.user._id);
    if (user) {
      user.progress += (score * 10);
      await user.save();
    }
    res.json({ message: 'Quiz submitted successfully', score });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
