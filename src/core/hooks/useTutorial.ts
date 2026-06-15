import { useEffect, useState } from 'react'

const TUTORIAL_STORAGE_KEY = 'oslabx.tutorials.v1'

interface TutorialState {
  [moduleId: string]: boolean
}

export interface TutorialStep {
  id: string
  targetSelector: string
  title: string
  description: string
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center'
}

export interface TutorialConfig {
  moduleId: string
  steps: TutorialStep[]
}

function getStoredTutorialState(): TutorialState {
  if (typeof window === 'undefined') return {}
  try {
    const stored = window.localStorage.getItem(TUTORIAL_STORAGE_KEY)
    return stored ? JSON.parse(stored) : {}
  } catch {
    return {}
  }
}

function setTutorialCompleted(moduleId: string): void {
  if (typeof window === 'undefined') return
  const state = getStoredTutorialState()
  state[moduleId] = true
  window.localStorage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify(state))
}

function isTutorialCompleted(moduleId: string): boolean {
  const state = getStoredTutorialState()
  return Boolean(state[moduleId])
}

export function useTutorial(config: TutorialConfig) {
  const [isOpen, setIsOpen] = useState(false)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [hasCompleted, setHasCompleted] = useState(false)

  useEffect(() => {
    const completed = isTutorialCompleted(config.moduleId)
    setHasCompleted(completed)
    if (!completed) {
      setIsOpen(true)
    }
  }, [config.moduleId])

  const nextStep = () => {
    if (currentStepIndex < config.steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1)
    } else {
      completeTutorial()
    }
  }

  const previousStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1)
    }
  }

  const completeTutorial = () => {
    setTutorialCompleted(config.moduleId)
    setHasCompleted(true)
    setIsOpen(false)
    setCurrentStepIndex(0)
  }

  const skipTutorial = () => {
    setTutorialCompleted(config.moduleId)
    setHasCompleted(true)
    setIsOpen(false)
    setCurrentStepIndex(0)
  }

  const resetTutorial = () => {
    if (typeof window !== 'undefined') {
      const state = getStoredTutorialState()
      delete state[config.moduleId]
      window.localStorage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify(state))
    }
    setHasCompleted(false)
    setIsOpen(true)
    setCurrentStepIndex(0)
  }

  return {
    isOpen,
    setIsOpen,
    currentStep: config.steps[currentStepIndex],
    currentStepIndex,
    totalSteps: config.steps.length,
    nextStep,
    previousStep,
    completeTutorial,
    skipTutorial,
    resetTutorial,
    hasCompleted,
  }
}