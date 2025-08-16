import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd'
import { Clock, DollarSign, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'

interface PipelineKanbanProps {
  onDrillDown: (data: any) => void
}

export const PipelineKanban: React.FC<PipelineKanbanProps> = ({ onDrillDown }) => {
  const { data, isLoading } = useDashboard()
  const [pipelineData, setPipelineData] = useState(data?.pipeline || null)

  React.useEffect(() => {
    if (data?.pipeline) {
      setPipelineData(data.pipeline)
    }
  }, [data])

  if (isLoading || !pipelineData) {
    return (
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded mb-2"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    )
  }

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination || !pipelineData) return

    const { source, destination } = result
    const sourceStageId = source.droppableId
    const destStageId = destination.droppableId

    if (sourceStageId === destStageId) {
      // Reorder within same stage
      const stage = pipelineData.stages.find(s => s.id === sourceStageId)
      if (!stage) return

      const newOpportunities = Array.from(stage.opportunities)
      const [removed] = newOpportunities.splice(source.index, 1)
      newOpportunities.splice(destination.index, 0, removed)

      const newStages = pipelineData.stages.map(s =>
        s.id === sourceStageId ? { ...s, opportunities: newOpportunities } : s
      )

      setPipelineData({ ...pipelineData, stages: newStages })
    } else {
      // Move between stages
      const sourceStage = pipelineData.stages.find(s => s.id === sourceStageId)
      const destStage = pipelineData.stages.find(s => s.id === destStageId)
      if (!sourceStage || !destStage) return

      const newSourceOpportunities = Array.from(sourceStage.opportunities)
      const [moved] = newSourceOpportunities.splice(source.index, 1)

      const newDestOpportunities = Array.from(destStage.opportunities)
      newDestOpportunities.splice(destination.index, 0, moved)

      const newStages = pipelineData.stages.map(s => {
        if (s.id === sourceStageId) {
          return { ...s, opportunities: newSourceOpportunities }
        }
        if (s.id === destStageId) {
          return { ...s, opportunities: newDestOpportunities }
        }
        return s
      })

      setPipelineData({ ...pipelineData, stages: newStages })
    }
  }

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high': return 'text-danger-600 bg-danger-100'
      case 'medium': return 'text-warning-600 bg-warning-100'
      case 'low': return 'text-success-600 bg-success-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getProbabilityColor = (probability: number) => {
    if (probability >= 80) return 'text-success-600'
    if (probability >= 60) return 'text-warning-600'
    if (probability >= 40) return 'text-primary-600'
    return 'text-danger-600'
  }

  return (
    <div className="space-y-6">
      {/* Pipeline Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Pipeline</p>
              <p className="text-2xl font-bold text-blue-900">
                ${(pipelineData.totalValue / 1000).toFixed(0)}K
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Total Opportunities</p>
              <p className="text-2xl font-bold text-green-900">
                {pipelineData.stages.reduce((sum, stage) => sum + stage.count, 0)}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-yellow-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">Avg Time in Stage</p>
              <p className="text-2xl font-bold text-yellow-900">
                {Math.round(pipelineData.timeInStage.reduce((sum, stage) => sum + stage.averageDays, 0) / pipelineData.timeInStage.length)}d
              </p>
            </div>
            <Clock className="h-8 w-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Conversion Rate</p>
              <p className="text-2xl font-bold text-purple-900">
                {pipelineData.conversionRates[pipelineData.conversionRates.length - 1]?.rate || 0}%
              </p>
            </div>
            <CheckCircle className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {pipelineData.stages.map((stage) => (
            <div key={stage.id} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">{stage.name}</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">{stage.count}</span>
                  <span className="text-sm font-medium text-gray-900">
                    ${(stage.totalValue / 1000).toFixed(0)}K
                  </span>
                </div>
              </div>

              <Droppable droppableId={stage.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`min-h-[200px] p-2 rounded-lg transition-colors ${
                      snapshot.isDraggingOver ? 'bg-blue-50' : 'bg-gray-50'
                    }`}
                  >
                    {stage.opportunities.map((opportunity, index) => (
                      <Draggable
                        key={opportunity.id}
                        draggableId={opportunity.id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <motion.div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                            className={`mb-3 p-4 bg-white rounded-lg shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow ${
                              snapshot.isDragging ? 'shadow-lg' : ''
                            }`}
                            onClick={() => onDrillDown({ type: 'opportunity', data: opportunity })}
                          >
                            <div className="space-y-3">
                              <div>
                                <h4 className="font-medium text-gray-900 text-sm line-clamp-2">
                                  {opportunity.name}
                                </h4>
                                <p className="text-xs text-gray-500">{opportunity.company}</p>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="text-lg font-bold text-primary-600">
                                  ${(opportunity.value / 1000).toFixed(0)}K
                                </span>
                                <span className={`text-sm font-medium ${getProbabilityColor(opportunity.probability)}`}>
                                  {opportunity.probability}%
                                </span>
                              </div>

                              <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>{opportunity.leadSource}</span>
                                <span>{opportunity.industry}</span>
                              </div>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-1">
                                  <Clock className="h-3 w-3 text-gray-400" />
                                  <span className="text-xs text-gray-500">
                                    {opportunity.daysInStage}d
                                  </span>
                                </div>
                                {opportunity.daysInStage > 14 && (
                                  <div className="flex items-center space-x-1">
                                    <AlertTriangle className="h-3 w-3 text-warning-500" />
                                    <span className="text-xs text-warning-600">Stuck</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      {/* Time in Stage Heat Map */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Time in Stage Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {pipelineData.timeInStage.map((stageData) => (
            <div key={stageData.stage} className="p-4 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{stageData.stage}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(stageData.riskLevel)}`}>
                  {stageData.riskLevel}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Avg Days:</span>
                  <span className="font-medium">{stageData.averageDays}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Opportunities:</span>
                  <span className="font-medium">{stageData.opportunities}</span>
                </div>
                {stageData.averageDays > 14 && (
                  <div className="text-xs text-warning-600 bg-warning-50 p-2 rounded">
                    ⚠️ Consider escalation - opportunities stuck >14 days
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
