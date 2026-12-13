import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from '../src/App.jsx'

test('shows the app name', () => {
  render(<App />)
  expect(screen.getByText('AI Use-Case Tracker')).toBeInTheDocument()
})
