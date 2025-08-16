import React, { useState } from 'react';
import { CheckCircle, PlayCircle, HelpCircle, Clock, Target, Zap, FileText, Presentation, Mail } from 'lucide-react';

interface DailyTaskPanelProps {
  day: number;
  title: string;
  description: string;
  tasks: Task[];
  onTaskComplete: (taskId: string) => void;
}

interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

const DailyTaskPanel: React.FC<DailyTaskPanelProps> = ({ day, title, description, tasks, onTaskComplete }) => {
  const [taskList, setTaskList] = useState<Task[]>(tasks);
  const [showHelp, setShowHelp] = useState<string | null>(null);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const handleTaskToggle = (taskId: string) => {
    const updatedTasks = taskList.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    setTaskList(updatedTasks);
    onTaskComplete(taskId);
  };

  const startTimer = () => {
    setIsTimerRunning(true);
    const timer = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  };

  const stopTimer = () => {
    setIsTimerRunning(false);
  };

  const getDayIcon = (day: number) => {
    const icons = {
      1: Target,
      2: Zap,
      3: FileText,
      4: Presentation,
      5: Mail
    };
    const IconComponent = icons[day as keyof typeof icons] || Target;
    return <IconComponent className="w-6 h-6" />;
  };

  const getDayColor = (day: number) => {
    const colors = {
      1: 'from-blue-500 to-blue-600',
      2: 'from-green-500 to-green-600',
      3: 'from-purple-500 to-purple-600',
      4: 'from-orange-500 to-orange-600',
      5: 'from-red-500 to-red-600'
    };
    return colors[day as keyof typeof colors] || 'from-blue-500 to-blue-600';
  };

  const completedTasks = taskList.filter(task => task.completed).length;
  const progressPercentage = (completedTasks / taskList.length) * 100;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      {/* Day Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className={`w-16 h-16 bg-gradient-to-r ${getDayColor(day)} rounded-full flex items-center justify-center text-white`}>
            {getDayIcon(day)}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Day {day}: {title}</h2>
            <p className="text-gray-600">{description}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">Estimated Time</div>
          <div className="text-2xl font-bold text-blue-600">20-30 min</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Progress</span>
          <span className="text-sm font-medium text-gray-700">{completedTasks}/{taskList.length} tasks</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
        <div className="text-center mt-2">
          <span className="text-sm text-gray-600">
            {progressPercentage === 100 ? '🎉 All tasks completed!' : `${Math.round(progressPercentage)}% complete`}
          </span>
        </div>
      </div>

      {/* Tasks */}
      <div className="space-y-4 mb-6">
        {taskList.map((task) => (
          <div key={task.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3 flex-1">
                <button
                  onClick={() => handleTaskToggle(task.id)}
                  className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                    task.completed
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {task.completed && <CheckCircle className="w-4 h-4" />}
                </button>
                <div className="flex-1">
                  <h3 className={`font-medium ${task.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                    {task.title}
                  </h3>
                  <p className={`text-sm ${task.completed ? 'text-gray-400' : 'text-gray-600'}`}>
                    {task.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowHelp(showHelp === task.id ? null : task.id)}
                  className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                  title="Get help with this task"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Help Section */}
            {showHelp === task.id && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center space-x-2 mb-3">
                  <HelpCircle className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-900">Need help with this task?</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-blue-900 mb-2">Quick Tips</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Take your time to think through this</li>
                      <li>• Use the resources in your toolkit</li>
                      <li>• Don't worry about perfection</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-blue-900 mb-2">Video Guide</h4>
                    <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition-colors">
                      <PlayCircle className="w-4 h-4" />
                      <span className="text-sm">Watch 90-second explainer</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Session Timer */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Clock className="w-5 h-5 text-gray-600" />
            <div>
              <div className="text-sm text-gray-600">Session Time</div>
              <div className="text-lg font-mono font-bold text-gray-900">
                {Math.floor(timeSpent / 60)}:{(timeSpent % 60).toString().padStart(2, '0')}
              </div>
            </div>
          </div>
          <div className="flex space-x-2">
            {!isTimerRunning ? (
              <button
                onClick={startTimer}
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center space-x-2"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Start</span>
              </button>
            ) : (
              <button
                onClick={stopTimer}
                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors flex items-center space-x-2"
              >
                <Clock className="w-4 h-4" />
                <span>Stop</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Daily Motivation */}
      <div className="mt-6 text-center">
        <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-50 to-purple-50 px-4 py-2 rounded-full">
          <Zap className="w-4 h-4 text-blue-600" />
          <span className="text-sm text-blue-800 font-medium">
            {day === 1 && "You're starting an amazing journey!"}
            {day === 2 && "Building momentum - keep going!"}
            {day === 3 && "Halfway there - you're doing great!"}
            {day === 4 && "Almost there - finish strong!"}
            {day === 5 && "Final day - time to shine!"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DailyTaskPanel;
