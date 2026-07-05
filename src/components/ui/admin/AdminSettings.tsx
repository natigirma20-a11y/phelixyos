import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Save, Shield, Eye, Bell, Globe, Palette, Link, Plus, Trash2 } from 'lucide-react'
import { useAdmin } from '@/lib/admin-store'
import { useSettingsSync } from '@/lib/supabase-sync'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

const EASE = [0.25, 1, 0.5, 1]

export default function AdminSettings() {
  const { state } = useAdmin()
  const { saveSettings } = useSettingsSync()
  const [saved, setSaved] = useState(false)

  // Local form state synced with store
  const [form, setForm] = useState(state.settings)

  useEffect(() => {
    setForm(state.settings)
  }, [state.settings])

  const handleSave = async (area: string) => {
    await saveSettings({ ...form } as any)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold font-display text-white">Settings</h2>
        <p className="text-text-muted text-xs mt-1">Manage site configuration</p>
      </div>

      {/* Site Information */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-[rgba(0,229,255,0.06)]">
          <CardHeader className="p-5 pb-3">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold font-display text-white">Site Information</h3>
            </div>
          </CardHeader>
          <CardContent className="p-5 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <Input label="Site Name" value={form.siteName} onChange={e => setForm({...form, siteName: e.target.value})} />
              </div>
              <div>
                <Input label="Tagline" value={form.tagline} onChange={e => setForm({...form, tagline: e.target.value})} />
              </div>
              <div>
                <Input label="Contact Email" type="email" value={form.contactEmail} onChange={e => setForm({...form, contactEmail: e.target.value})} />
              </div>
              <div>
                <Input label="Privacy Policy Link" value={form.privacyPolicyLink} onChange={e => setForm({...form, privacyPolicyLink: e.target.value})} />
              </div>
            </div>
            <Button onClick={() => handleSave('site')} size="sm"><Save className="w-3.5 h-3.5 mr-1" /> Save</Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Appearance */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <Card className="border-[rgba(0,229,255,0.06)]">
          <CardHeader className="p-5 pb-3">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold font-display text-white">Appearance</h3>
            </div>
          </CardHeader>
          <CardContent className="p-5 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-xs tracking-wider uppercase text-text-muted font-medium block mb-1">Primary Color</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={form.primaryColor}
                    onChange={e => setForm({...form, primaryColor: e.target.value})}
                    className="w-10 h-10 rounded-lg border border-[rgba(0,229,255,0.1)] bg-transparent cursor-pointer" />
                  <span className="text-xs text-text-muted">{form.primaryColor}</span>
                </div>
              </div>
            </div>
            <div className="space-y-3 mb-4">
              {[
                { key: 'darkMode' as const, label: 'Enable dark mode' },
                { key: 'animations' as const, label: 'Enable page animations' },
              ].map(toggle => (
                <div key={toggle.key} className="flex items-center gap-3">
                  <input type="checkbox" id={`ap-${toggle.key}`} checked={form[toggle.key]}
                    onChange={e => setForm({...form, [toggle.key]: e.target.checked})}
                    className="h-4 w-4 accent-cyan-400" />
                  <label htmlFor={`ap-${toggle.key}`} className="text-xs text-text-secondary">{toggle.label}</label>
                </div>
              ))}
            </div>
            <Button onClick={() => handleSave('appearance')} size="sm"><Save className="w-3.5 h-3.5 mr-1" /> Save</Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Social Links */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
        <Card className="border-[rgba(0,229,255,0.06)]">
          <CardHeader className="p-5 pb-3">
            <div className="flex items-center gap-2">
              <Link className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold font-display text-white">Social Links</h3>
            </div>
          </CardHeader>
          <CardContent className="p-5 pt-2">
            <div className="space-y-3 mb-4">
              {form.socialLinks.map((link, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Input
                    placeholder="Platform"
                    value={link.platform}
                    onChange={e => {
                      const updated = [...form.socialLinks]
                      updated[i] = { ...updated[i], platform: e.target.value }
                      setForm({ ...form, socialLinks: updated })
                    }}
                    className="w-40"
                  />
                  <Input
                    placeholder="URL"
                    value={link.url}
                    onChange={e => {
                      const updated = [...form.socialLinks]
                      updated[i] = { ...updated[i], url: e.target.value }
                      setForm({ ...form, socialLinks: updated })
                    }}
                    className="flex-1"
                  />
                  <button
                    onClick={() => setForm({ ...form, socialLinks: form.socialLinks.filter((_, j) => j !== i) })}
                    className="p-2 text-red-400/50 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setForm({ ...form, socialLinks: [...form.socialLinks, { platform: '', url: '' }] })}
                className="flex items-center gap-2"
              >
                <Plus className="w-3.5 h-3.5" /> Add Link
              </Button>
            </div>
            <Button onClick={() => handleSave('social')} size="sm"><Save className="w-3.5 h-3.5 mr-1" /> Save</Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Security */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="border-[rgba(0,229,255,0.06)]">
          <CardHeader className="p-5 pb-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold font-display text-white">Security & Privacy</h3>
            </div>
          </CardHeader>
          <CardContent className="p-5 pt-2">
            <div className="space-y-3 mb-4">
              {[
                { key: 'twoFactor' as const, label: 'Require 2FA for admin access' },
                { key: 'dataBackup' as const, label: 'Enable daily automatic backups' },
              ].map(toggle => (
                <div key={toggle.key} className="flex items-center gap-3">
                  <input type="checkbox" id={`sec-${toggle.key}`} checked={form[toggle.key]}
                    onChange={e => setForm({...form, [toggle.key]: e.target.checked})}
                    className="h-4 w-4 accent-cyan-400" />
                  <label htmlFor={`sec-${toggle.key}`} className="text-xs text-text-secondary">{toggle.label}</label>
                </div>
              ))}
            </div>
            <Button onClick={() => handleSave('security')} size="sm"><Save className="w-3.5 h-3.5 mr-1" /> Save</Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Toast */}
      {saved && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          className="fixed bottom-8 right-8 px-5 py-3 rounded-xl bg-green-500/20 border border-green-500/30 text-green-400 text-xs font-medium shadow-lg">
          Settings saved successfully!
        </motion.div>
      )}
    </div>
  )
}
