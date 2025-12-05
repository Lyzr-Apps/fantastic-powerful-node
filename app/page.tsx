'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { X, Send, Loader2, CheckCircle, AlertCircle } from 'lucide-react'

interface Notification {
  id: string
  type: 'success' | 'error'
  message: string
}

export default function HomePage() {
  const [recipients, setRecipients] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const charCount = body.length
  const isFormValid = recipients.trim() && subject.trim() && body.trim()

  // Auto-expand textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.max(200, textareaRef.current.scrollHeight) + 'px'
    }
  }, [body])

  // Remove notification after delay
  useEffect(() => {
    if (notifications.length === 0) return
    const timer = setTimeout(() => {
      setNotifications((prev) => prev.slice(1))
    }, 4000)
    return () => clearTimeout(timer)
  }, [notifications])

  const validateEmails = (emailString: string): { valid: boolean; emails: string[] } => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const emails = emailString
      .split(',')
      .map((email) => email.trim())
      .filter((email) => email.length > 0)

    const allValid = emails.every((email) => emailRegex.test(email))
    return { valid: allValid && emails.length > 0, emails }
  }

  const handleSendEmail = async () => {
    const { valid, emails } = validateEmails(recipients)

    if (!valid) {
      addNotification('error', 'Please enter valid email address(es)')
      return
    }

    if (!subject.trim()) {
      addNotification('error', 'Subject line is required')
      return
    }

    if (!body.trim()) {
      addNotification('error', 'Message body is required')
      return
    }

    setLoading(true)

    try {
      const recipientList = emails.join(', ')
      const prompt = `Send an email to ${recipientList} with subject "${subject}" and message: ${body}`

      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          agent_id: '6932b8d91f3e985c1e35c241',
        }),
      })

      const data = await response.json()

      if (data.success) {
        const successMessage = data.response?.result
          ?? data.response?.message
          ?? (typeof data.response === 'string' ? data.response : null)
          ?? data.raw_response
          ?? 'Email sent successfully!'

        addNotification('success', successMessage)
        clearForm()
      } else {
        const errorMessage = data.response?.error
          ?? data.response?.message
          ?? data.raw_response
          ?? 'Failed to send email'
        addNotification('error', errorMessage)
      }
    } catch (error) {
      console.error('Error sending email:', error)
      addNotification('error', 'Error sending email. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const clearForm = () => {
    setRecipients('')
    setSubject('')
    setBody('')
  }

  const addNotification = (type: 'success' | 'error', message: string) => {
    const id = Date.now().toString()
    setNotifications((prev) => [...prev, { id, type, message }])
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Gmail Sender</h1>
        <p className="text-gray-600">Compose and send emails quickly</p>
      </div>

      {/* Main Compose Card */}
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-lg border-gray-200">
          <CardHeader className="border-b border-gray-200">
            <CardTitle className="text-2xl">Compose Email</CardTitle>
          </CardHeader>

          <CardContent className="p-6">
            <div className="space-y-6">
              {/* Recipients Field */}
              <div>
                <label htmlFor="recipients" className="block text-sm font-medium text-gray-700 mb-2">
                  To
                </label>
                <Input
                  id="recipients"
                  type="email"
                  placeholder="recipient@example.com, another@example.com"
                  value={recipients}
                  onChange={(e) => setRecipients(e.target.value)}
                  disabled={loading}
                  className="w-full"
                />
                <p className="mt-1 text-xs text-gray-500">Separate multiple emails with commas</p>
              </div>

              {/* Subject Field */}
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                  Subject
                </label>
                <Input
                  id="subject"
                  type="text"
                  placeholder="Enter subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={loading}
                  className="w-full"
                />
              </div>

              {/* Body Field */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor="body" className="block text-sm font-medium text-gray-700">
                    Message
                  </label>
                  <span className="text-xs text-gray-500">{charCount} characters</span>
                </div>
                <Textarea
                  ref={textareaRef}
                  id="body"
                  placeholder="Compose your message..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  disabled={loading}
                  className="w-full min-h-[200px] resize-none"
                  rows={4}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleSendEmail}
                  disabled={!isFormValid || loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Email
                    </>
                  )}
                </Button>
                <Button
                  onClick={clearForm}
                  disabled={loading}
                  variant="outline"
                  className="px-6 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Clear
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notifications */}
      <div className="fixed top-4 right-4 space-y-2 max-w-md">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`p-4 rounded-lg shadow-md flex items-start gap-3 animate-in slide-in-from-top-2 ${
              notification.type === 'success'
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <p
                className={`text-sm font-medium ${
                  notification.type === 'success' ? 'text-green-900' : 'text-red-900'
                }`}
              >
                {notification.message}
              </p>
            </div>
            <button
              onClick={() =>
                setNotifications((prev) =>
                  prev.filter((n) => n.id !== notification.id)
                )
              }
              className="text-gray-400 hover:text-gray-600 flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
