import React from 'react';
import { Settings, TrendingUp, CheckCircle, XCircle } from 'lucide-react';
import { UserPreferences, AITrainingData } from '../../types/smart-suggestions';

interface LearningTabContentProps {
  userPreferences: UserPreferences | null;
  aiTrainingData: AITrainingData[];
  onPreferencesUpdate: (field: keyof UserPreferences, value: any) => void;
}

const LearningTabContent: React.FC<LearningTabContentProps> = ({
  userPreferences,
  aiTrainingData,
  onPreferencesUpdate
}) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Preferences */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Settings className="w-5 h-5 text-[#D4AF37]" />
            <span>User Preferences</span>
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
              <select
                value={userPreferences?.industry || ''}
                onChange={(e) => onPreferencesUpdate('industry', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
              >
                <option value="consulting">Consulting</option>
                <option value="technology">Technology</option>
                <option value="finance">Finance</option>
                <option value="healthcare">Healthcare</option>
                <option value="education">Education</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Target Audience</label>
              <div className="space-y-2">
                {['entrepreneurs', 'consultants', 'small-business', 'enterprise', 'startups'].map(audience => (
                  <label key={audience} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={userPreferences?.targetAudience.includes(audience) || false}
                      onChange={(e) => {
                        const current = userPreferences?.targetAudience || [];
                        const updated = e.target.checked
                          ? [...current, audience]
                          : current.filter(a => a !== audience);
                        onPreferencesUpdate('targetAudience', updated);
                      }}
                      className="rounded border-gray-300 text-[#D4AF37] focus:ring-[#D4AF37]"
                    />
                    <span className="text-sm text-gray-700 capitalize">{audience.replace('-', ' ')}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Tone</label>
              <select
                value={userPreferences?.preferredTone || ''}
                onChange={(e) => onPreferencesUpdate('preferredTone', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
              >
                <option value="professional-yet-friendly">Professional yet Friendly</option>
                <option value="formal">Formal</option>
                <option value="casual">Casual</option>
                <option value="persuasive">Persuasive</option>
                <option value="educational">Educational</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Risk Tolerance</label>
              <select
                value={userPreferences?.riskTolerance || ''}
                onChange={(e) => onPreferencesUpdate('riskTolerance', e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
              >
                <option value="conservative">Conservative</option>
                <option value="moderate">Moderate</option>
                <option value="aggressive">Aggressive</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Suggestion Frequency</label>
              <select
                value={userPreferences?.suggestionFrequency || ''}
                onChange={(e) => onPreferencesUpdate('suggestionFrequency', e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
              >
                <option value="minimal">Minimal</option>
                <option value="moderate">Moderate</option>
                <option value="aggressive">Aggressive</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Learning Rate: {userPreferences?.learningRate ? Math.round(userPreferences.learningRate * 100) : 0}%
              </label>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-[#D4AF37] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(userPreferences?.learningRate || 0) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Learning Analytics */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-[#D4AF37]" />
            <span>Learning Analytics</span>
          </h3>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                <div className="text-2xl font-bold text-[#D4AF37]">
                  {aiTrainingData.filter(d => d.outcome === 'positive').length}
                </div>
                <div className="text-sm text-gray-600">Positive Outcomes</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                <div className="text-2xl font-bold text-blue-600">
                  {aiTrainingData.filter(d => d.outcome === 'negative').length}
                </div>
                <div className="text-sm text-gray-600">Learning Opportunities</div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Recent Learning Data</h4>
              {aiTrainingData.slice(0, 3).map((data, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                  <div className="flex items-center space-x-2">
                    {data.outcome === 'positive' ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600" />
                    )}
                    <span className="text-sm text-gray-700">{data.feedback}</span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(data.timestamp).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningTabContent;
