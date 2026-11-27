import React, { useEffect, useState } from 'react'
import { ELButton } from '../components/ui/button'
import { ELCard } from '../components/ui/card'
import { Users, Folder, Menu, LogOut, Shield, UserCircle, Package, AlertCircle, Clock, XCircle, CheckCircle, MapPin, Heart, Star } from 'lucide-react'

export const Groups = () => {
  const [userGroups, setUserGroups] = useState([])
  const [createCode, setCreateCode] = useState('')

  useEffect(() => {
    // Fetch user groups from Supabase
    const mockGroups = [
      {
        id: '1',
        name: 'The Syndicate',
        code: 'SYNDICATE',
        members: 5,
        description: 'Friends since college',
        role: 'owner' as 'owner' | 'member'
      },
      {
        id: '2',
        name: 'Study Group',
        code: 'STUDY',
        members: 3,
        description: 'Study buddies',
        role: 'member'
      }
    ]
    setUserGroups(mockGroups)
  }, [])

  const handleCreateGroup = () => {
    // Create group logic
    console.log('Creating group with code:', createCode)
    setCreateCode('')
  }

  const handleJoinGroup = (code: string) => {
    // Join group logic
    console.log('Joining group with code:', code)
  }

  return (
    <div className="min-h-screen bg-background py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <ELCard className="p-6 mb-8">
          <h2 className="text-3xl font-bold text-primary mb-4">Your Groups</h2>
          <p className="text-muted">Create or join private groups with friends</p>
          <ELButton variant="secondary" size="large" onClick={() => console.log('Create new group')}>
            Create a Group
          </ELButton>
        </ELCard>

        {/* Create Group Section */}
        <ELCard className="p-6 mb-8">
          <h2 className="text-2xl font-bold text-primary mb-4">Create a Group</h2>
          <p className="text-muted mb-4">Invite friends to compete together</p>
          <div className="flex gap-3 mb-4">
            <input
              type="text"
              value={createCode}
              on={(e: any) => setCreateCode(e.target.value)}
              placeholder="Group name"
              className="flex-1 bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
              required
            />
          </div>
          <ELButton variant="primary" size="large" onClick={handleCreateGroup}>
            Create Group
          </ELButton>
        </ELCard>

        {/* Existing Groups */}
        <ELCard>
          <h2 className="text-2xl font-bold text-primary mb-4">My Groups</h2>
          <p className="text-muted mb-4">Groups you've joined</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {userGroups.map((group) => (
              <ELCard key={group.id} className="p-6 border-b border-primary/10 last:border-0 hover:bg-primary/5 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-primary">{group.name}</h3>
                      <p className="text-muted text-sm">{group.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-vibrant font-medium">{group.members} members</p>
                    <p className="text-muted text-xs">Code: {group.code}</p>
                  </div>
                </div>
              </ELCard>
            ))}
            {userGroups.length === 0 && (
              <p className="text-center text-muted py-8">No groups yet. Create one above!</p>
            )}
          </div>
        </ELCard>
      </div>
    </div>
  )
}