/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Contestant, Matchup } from '../types';
import { api, supabaseConfig, saveSupabaseConfig, clearSupabaseConfig } from '../lib/supabase';
import { DEFAULT_CONTESTANTS } from '../lib/defaultData';
import { 
  Lock, Check, Database, Play, Square, Award, RefreshCw, Plus, Trash2, Globe, Users, BarChart3, Settings, Edit3, Sparkles, AlertTriangle, Info
} from 'lucide-react';

interface AdminPanelProps {
  matchups: Matchup[];
  contestants: Contestant[];
  onDataRefresh: () => void;
  onClose: () => void;
}

// Extensible list of admin login credentials
const ADMIN_CREDENTIALS = [
  { email: 'admin@waterboyz.com', password: 'atlanta2026' },
  { email: 'davedotgordon@gmail.com', password: 'admin2026' }
];

export default function AdminPanel({
  matchups: liveMatchups,
  contestants: liveContestants,
  onDataRefresh,
  onClose
}: AdminPanelProps) {
  // Auth state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // View state
  const [activeTab, setActiveTab] = useState<'control' | 'brackets' | 'contestants' | 'supabase'>('brackets');

  // Brackets list state
  const [brackets, setBrackets] = useState<any[]>([]);
  const [bracketsLoading, setBracketsLoading] = useState(false);
  const [newBracketName, setNewBracketName] = useState('');
  const [newBracketDescription, setNewBracketDescription] = useState('');
  const [newBracketSize, setNewBracketSize] = useState<number>(64);
  const [newBracketUsePlaceholders, setNewBracketUsePlaceholders] = useState<boolean>(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Custom modal / alert states
  const [confirmConfig, setConfirmConfig] = useState<{
    title: string;
    message: string;
    onConfirm: () => void | Promise<void>;
    confirmText?: string;
    cancelText?: string;
    isDestructive?: boolean;
  } | null>(null);

  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    message: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  const triggerAlert = (message: string, title = "Notification", type: 'success' | 'error' | 'info' = 'info') => {
    setAlertConfig({ title, message, type });
  };

  const triggerConfirm = (message: string, onConfirm: () => void | Promise<void>, title = "Are you sure?", isDestructive = false) => {
    setConfirmConfig({
      title,
      message,
      onConfirm,
      isDestructive
    });
  };

  // Selected bracket for editing
  const [editingBracketId, setEditingBracketId] = useState<string | null>(null);
  const [editingBracketName, setEditingBracketName] = useState<string>('');
  const [editingBracketDescription, setEditingBracketDescription] = useState<string>('');
  const [editingBracketGuideTitle, setEditingBracketGuideTitle] = useState<string>('');
  const [editingBracketGuideContent, setEditingBracketGuideContent] = useState<string>('');
  const [editingBracketStatus, setEditingBracketStatus] = useState<string>('');
  const [editingBracketRegionsCount, setEditingBracketRegionsCount] = useState<number>(4);
  const [editingBracketRegions, setEditingBracketRegions] = useState<Array<{ name: string; description: string }>>([]);
  const [localMatchups, setLocalMatchups] = useState<Matchup[]>([]);
  const [localContestants, setLocalContestants] = useState<Contestant[]>([]);
  const [matchupTimers, setMatchupTimers] = useState<Record<number, number>>({});

  const loadBracketsList = async (autoSelect = false) => {
    try {
      setBracketsLoading(true);
      const list = await api.getBrackets();
      setBrackets(list || []);
      
      // Auto-select the active bracket if none is selected yet and requested
      if (autoSelect && list && list.length > 0 && !editingBracketId) {
        const activeB = list.find((b: any) => b.status === 'active') || list[0];
        if (activeB) {
          setEditingBracketId(activeB.id);
          setActiveTab('control');
        }
      }
    } catch (e) {
      console.error('Failed to load brackets list:', e);
    } finally {
      setBracketsLoading(false);
    }
  };

  const loadEditingBracketData = async (id: string) => {
    try {
      const b = await api.getBracket(id);
      if (b) {
        setEditingBracketName(b.name);
        setEditingBracketDescription(b.description || '');
        setEditingBracketGuideTitle(b.guide_title || 'How is the bracket advanced?');
        setEditingBracketGuideContent(b.guide_content || 'Our bracket runs on a real-time host controller. During the live stream, the podcast crew will activate matches, let listener votes gather, announce winners, and lock in the bracket tree!');
        setEditingBracketStatus(b.status || 'draft');
        
        const rCount = b.regions_count || 4;
        setEditingBracketRegionsCount(rCount);
        
        const defaultRegions = [
          { name: 'Peachtree', description: 'Wings, diners, and iconic southern flavor hubs.' },
          { name: 'Buckhead', description: 'Atlanta hip-hop, trap trailblazers, and R&B legends.' },
          { name: 'Midtown', description: 'Piedmont Park, stadiums, and city skyline hotspots.' },
          { name: 'Cascade', description: 'Unique lingo, dance crazes, and neighborhood culture.' }
        ];
        
        let loadedRegions = b.regions || [];
        if (loadedRegions.length < rCount) {
          const filledRegions = [...loadedRegions];
          for (let i = loadedRegions.length; i < rCount; i++) {
            filledRegions.push(defaultRegions[i] || { name: `Region ${i + 1}`, description: '' });
          }
          loadedRegions = filledRegions;
        }
        setEditingBracketRegions(loadedRegions.slice(0, rCount));

        setLocalMatchups(b.matchups || []);
        setLocalContestants(b.contestants || []);
      }
    } catch (e) {
      console.error('Failed to load editing bracket data:', e);
    }
  };

  useEffect(() => {
    if (editingBracketId) {
      loadEditingBracketData(editingBracketId);
    } else {
      setEditingBracketName('');
      setEditingBracketDescription('');
      setEditingBracketGuideTitle('');
      setEditingBracketGuideContent('');
      setEditingBracketStatus('');
      setLocalMatchups([]);
      setLocalContestants([]);
    }
  }, [editingBracketId]);

  const handleSelectBracket = async (bracketId: string) => {
    const success = await api.selectBracket(bracketId);
    if (success) {
      await loadBracketsList();
      onDataRefresh();
    } else {
      triggerAlert('Failed to switch bracket.', 'Error', 'error');
    }
  };

  const handlePublishActive = async () => {
    if (!editingBracketId) return;
    const success = await api.selectBracket(editingBracketId);
    if (success) {
      triggerAlert('Tournament published successfully! This tournament is now active live.', 'Success', 'success');
      await loadBracketsList();
      await loadEditingBracketData(editingBracketId);
      onDataRefresh();
    } else {
      triggerAlert('Failed to publish tournament.', 'Error', 'error');
    }
  };

  const handleUpdateStatus = async (id: string, status: 'draft' | 'active' | 'archived') => {
    const success = await api.updateBracketStatus(id, status);
    if (success) {
      await loadBracketsList();
      if (editingBracketId === id) {
        await loadEditingBracketData(id);
      }
      onDataRefresh();
    } else {
      triggerAlert('Failed to update tournament status.', 'Error', 'error');
    }
  };

  const handleCreateBracket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBracketName.trim()) return;
    
    setBracketsLoading(true);
    const result = await api.createBracket(newBracketName, newBracketDescription, newBracketSize, newBracketUsePlaceholders);
    if (result) {
      setNewBracketName('');
      setNewBracketDescription('');
      setNewBracketSize(64);
      setNewBracketUsePlaceholders(true);
      setIsCreateModalOpen(false);
      await loadBracketsList();
      onDataRefresh();
      // Auto-select the newly created bracket for background building!
      setEditingBracketId(result.id);
      setActiveTab('control');
    } else {
      triggerAlert('Failed to create bracket.', 'Error', 'error');
      setBracketsLoading(false);
    }
  };

  const handleDeleteBracket = async (bracketId: string, name: string) => {
    triggerConfirm(
      `Are you absolutely sure you want to delete the bracket "${name}"? This action is permanent and will delete all of its matchups and user votes!`,
      async () => {
        setBracketsLoading(true);
        const success = await api.deleteBracket(bracketId);
        if (success) {
          if (editingBracketId === bracketId) {
            setEditingBracketId(null);
            setActiveTab('brackets');
          }
          await loadBracketsList();
          onDataRefresh();
        } else {
          triggerAlert('Failed to delete bracket.', 'Error', 'error');
          setBracketsLoading(false);
        }
      },
      "Delete Bracket",
      true
    );
  };

  // Supabase settings state
  const [dbUrl, setDbUrl] = useState(supabaseConfig.supabaseUrl);
  const [dbKey, setDbKey] = useState(supabaseConfig.supabaseAnonKey);

  // Contestant edit form state
  const [editContestantId, setEditContestantId] = useState<string | null>(null);
  const [contestantToDeleteId, setContestantToDeleteId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formPhoto, setFormPhoto] = useState('');
  const [formSeed, setFormSeed] = useState(1);
  const [formRegion, setFormRegion] = useState<'Peachtree' | 'Buckhead' | 'Midtown' | 'Cascade'>('Peachtree');

  // Image Upload states
  const [imageUploading, setImageUploading] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleImageFileChange = async (file: File) => {
    if (!file) return;
    
    // Check if it's an image
    if (!file.type.startsWith('image/')) {
      setImageUploadError('Please select a valid image file (PNG, JPG, WEBP, GIF, etc.)');
      return;
    }
    
    // Check size (8MB limit)
    if (file.size > 8 * 1024 * 1024) {
      setImageUploadError('Image size must be smaller than 8MB.');
      return;
    }

    setImageUploading(true);
    setImageUploadError(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result as string;
        const uploadedUrl = await api.uploadImage(file.name, base64Data);
        if (uploadedUrl) {
          setFormPhoto(uploadedUrl);
        } else {
          setImageUploadError('Failed to upload image. Please try again.');
        }
        setImageUploading(false);
      };
      reader.onerror = () => {
        setImageUploadError('Error reading file.');
        setImageUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('File read error:', err);
      setImageUploadError('Failed to process image file.');
      setImageUploading(false);
    }
  };

  // Load auth session state
  useEffect(() => {
    const session = localStorage.getItem('waterboyz_admin_session');
    if (session === 'active') {
      setIsLoggedIn(true);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      loadBracketsList(true);
    }
  }, [isLoggedIn]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const validAdmin = ADMIN_CREDENTIALS.find(
      cred => cred.email === email.trim().toLowerCase() && cred.password === password
    );

    if (validAdmin) {
      setIsLoggedIn(true);
      localStorage.setItem('waterboyz_admin_session', 'active');
    } else {
      setAuthError('Invalid email or password. Please verify your credentials.');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('waterboyz_admin_session');
  };

  const handleSaveDbSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveSupabaseConfig(dbUrl, dbKey);
  };

  // Seeding default matchups
  const handleRestoreDefaultTournament = async () => {
    if (!editingBracketId) return;
    triggerConfirm(
      'Are you sure you want to reset the current bracket? This will clear all votes and reset matchups to Round 1!',
      async () => {
        await api.resetTournament(editingBracketId);
        await loadEditingBracketData(editingBracketId);
        onDataRefresh();
        triggerAlert('Bracket reset and pre-seeded successfully!', 'Success', 'success');
      },
      'Reset Bracket',
      true
    );
  };

  // Activate / deactivate matchups with optional timer
  const handleToggleMatchupActive = async (id: number, currentActive: boolean, durationSeconds: number = 0) => {
    if (!editingBracketId) return;
    const votingEndsAt = (!currentActive && durationSeconds > 0)
      ? new Date(Date.now() + durationSeconds * 1000).toISOString()
      : null;
    await api.setActiveMatchup(id, !currentActive, editingBracketId, votingEndsAt);
    await loadEditingBracketData(editingBracketId);
    onDataRefresh();
  };

  // Close matchup and advance winner
  const handleAdvanceWinner = async (matchupId: number, winnerId: string) => {
    if (!editingBracketId) return;
    const match = localMatchups.find(m => m.id === matchupId);
    const contestant = localContestants.find(c => c.id === winnerId);
    if (!match || !contestant) return;

    triggerConfirm(
      `Advance "${contestant.name}" to the next round of the bracket?`,
      async () => {
        await api.advanceMatchup(matchupId, winnerId, editingBracketId);
        await loadEditingBracketData(editingBracketId);
        onDataRefresh();
      },
      'Advance Contestant'
    );
  };

  // Edit contestant details
  const handleSelectContestantForEdit = (c: Contestant) => {
    setEditContestantId(c.id);
    setFormName(c.name);
    setFormPhoto(c.photo_url);
    setFormSeed(c.seed);
    setFormRegion(c.region);
  };

  const handleSaveContestant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !editingBracketId) return;

    const updated: Contestant = {
      id: editContestantId || 'c_' + Math.random().toString(36).substring(2, 9),
      name: formName,
      photo_url: formPhoto,
      seed: formSeed,
      region: formRegion
    };

    await api.saveContestant(updated, editingBracketId);
    setEditContestantId(null);
    setFormName('');
    setFormPhoto('');
    await loadEditingBracketData(editingBracketId);
    onDataRefresh();
  };

  const handleDeleteContestant = (contestantId: string) => {
    setContestantToDeleteId(contestantId);
  };

  const confirmDeleteContestant = async () => {
    if (!editingBracketId || !contestantToDeleteId) return;
    await api.deleteContestant(contestantToDeleteId, editingBracketId);
    if (editContestantId === contestantToDeleteId) {
      setEditContestantId(null);
      setFormName('');
      setFormPhoto('');
    }
    setContestantToDeleteId(null);
    await loadEditingBracketData(editingBracketId);
    onDataRefresh();
  };

  // Calculated properties
  const activeMatchup = localMatchups.find(m => m.is_active);
  const totalVotesCast = localMatchups.reduce((sum, m) => sum + m.votes_a + m.votes_b, 0);

  // Render Login Card
  if (!isLoggedIn) {
    return (
      <div className="bg-white rounded-none border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_#000000] max-w-md mx-auto my-12 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-2 bg-[#C8102E]" />
        
        <div className="w-12 h-12 bg-[#EBB400] border-2 border-black rounded-none flex items-center justify-center mb-6 shadow-[2px_2px_0px_0px_#000000]">
          <Lock className="w-6 h-6 text-black" />
        </div>

        <h3 className="text-2xl font-black uppercase tracking-tighter text-black">Admin Dashboard Login</h3>
        <p className="text-xs text-gray-700 font-extrabold mt-1">
          Requires authorization. Standard test credentials are listed below.
        </p>

        <form onSubmit={handleLogin} className="space-y-4 mt-6">
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-black mb-1.5">Email Address</label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-4 py-3 font-black text-sm text-black focus:outline-none focus:border-[#C8102E]"
              placeholder="admin@waterboyz.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-black mb-1.5">Password</label>
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-4 py-3 font-black text-sm text-black focus:outline-none focus:border-[#C8102E]"
              placeholder="••••••••"
              required
            />
          </div>

          {authError && (
            <div className="text-xs font-black text-[#C8102E] bg-white border-2 border-[#C8102E] rounded-none p-3 shadow-[2px_2px_0px_0px_#000000]">
              ⚠️ {authError}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-[#C8102E] hover:bg-red-700 text-white py-3.5 px-4 rounded-none font-black uppercase tracking-wider border-2 border-black transition-all cursor-pointer shadow-[3px_3px_0px_0px_#000000] hover:translate-y-[-1px]"
          >
            Authenticate Admin
          </button>
        </form>

        {/* Credentials Sandbox Helper */}
        <div className="mt-6 bg-[#F5F5DC] border-2 border-black p-4 rounded-none shadow-[3px_3px_0px_0px_#000000]">
          <span className="text-[10px] bg-[#EBB400] border border-black text-black px-2 py-0.5 rounded-none font-black uppercase">Authorized Admin Logins</span>
          <div className="mt-3 space-y-3">
            {ADMIN_CREDENTIALS.map((cred, index) => (
              <div key={index} className="text-xs font-extrabold text-gray-800 border-b border-black/10 last:border-0 pb-2 last:pb-0">
                <div>📧 Email: <span className="font-mono text-black font-black">{cred.email}</span></div>
                <div>🔑 Password: <span className="font-mono text-black font-black">{cred.password}</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F5DC] rounded-none border-4 border-black p-4 md:p-8 shadow-[8px_8px_0px_0px_#000000] my-6">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b-4 border-black mb-6">
        <div>
          <span className="text-white font-black uppercase text-[10px] tracking-wider bg-[#C8102E] px-2.5 py-1 rounded-none border-2 border-black shadow-[2px_2px_0px_0px_#000000]">
            SYSTEM ADMINISTRATOR
          </span>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-black mt-3">
            Show Manager Control Panel
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-black hover:bg-gray-800 text-[#EBB400] text-xs font-black py-2.5 px-4 rounded-none border-2 border-black transition shadow-[2px_2px_0px_0px_#C8102E] flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Create New Bracket
          </button>
          {editingBracketId && (
            <button
              onClick={handleRestoreDefaultTournament}
              className="bg-white border-2 border-black text-xs font-black py-2.5 px-4 rounded-none hover:bg-gray-100 transition shadow-[2px_2px_0px_0px_#000000] flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reset Bracket Data
            </button>
          )}
          <button
            onClick={handleLogout}
            className="bg-[#C8102E] hover:bg-red-700 text-white text-xs font-black py-2.5 px-4 rounded-none border-2 border-black transition shadow-[2px_2px_0px_0px_#000000] cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Editing Bracket Active Header */}
      {editingBracketId && (
        <div className="bg-black text-white p-4 rounded-none border-4 border-black mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-[4px_4px_0px_0px_#C8102E]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-[#EBB400] text-black font-black px-2 py-0.5 rounded-none uppercase border border-black">
                Currently Managing
              </span>
              {editingBracketStatus === 'active' && (
                <span className="text-[10px] bg-green-600 text-white font-black px-2 py-0.5 rounded-none uppercase border border-black animate-pulse">
                  Live Active
                </span>
              )}
              {editingBracketStatus === 'draft' && (
                <span className="text-[10px] bg-yellow-600 text-white font-black px-2 py-0.5 rounded-none uppercase border border-black">
                  Draft Mode
                </span>
              )}
              {editingBracketStatus === 'archived' && (
                <span className="text-[10px] bg-gray-600 text-white font-black px-2 py-0.5 rounded-none uppercase border border-black">
                  Archived Mode
                </span>
              )}
            </div>
            <h3 className="text-xl font-black mt-1 text-[#EBB400] tracking-tight">{editingBracketName}</h3>
          </div>
          
          <div className="flex items-center gap-2">
            {editingBracketStatus !== 'active' && (
              <button
                onClick={handlePublishActive}
                className="bg-[#C8102E] hover:bg-red-700 text-white text-xs font-black py-2.5 px-4 rounded-none border-2 border-black transition shadow-[2px_2px_0px_0px_#EBB400] cursor-pointer"
              >
                🚀 Publish / Make Active
              </button>
            )}
            <button
              onClick={() => {
                setEditingBracketId(null);
                setActiveTab('brackets');
              }}
              className="bg-white hover:bg-gray-100 text-black text-xs font-black py-2.5 px-4 rounded-none border-2 border-black transition shadow-[2px_2px_0px_0px_#000000] cursor-pointer"
            >
              ← Back to Bracket Manager
            </button>
          </div>
        </div>
      )}

      {/* Admin Tab Nav */}
      <div className="flex gap-2 border-b-2 border-black pb-3 mb-6 overflow-x-auto">
        <button
          onClick={() => {
            setActiveTab('brackets');
            loadBracketsList();
          }}
          className={`px-4 py-3 rounded-none text-xs font-black uppercase tracking-widest border-2 transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'brackets' 
              ? 'bg-black text-[#EBB400] border-black shadow-[2px_2px_0px_0px_#C8102E]' 
              : 'bg-white text-black border-black hover:bg-gray-50'
          }`}
        >
          <Award className="w-4 h-4" /> Bracket Manager ({brackets.length})
        </button>
        <button
          onClick={() => {
            if (!editingBracketId) {
              alert('Please select a bracket from the list below to manage details first!');
              return;
            }
            setActiveTab('control');
          }}
          className={`px-4 py-3 rounded-none text-xs font-black uppercase tracking-widest border-2 transition cursor-pointer flex items-center gap-2 ${
            !editingBracketId ? 'opacity-50 cursor-not-allowed' : ''
          } ${
            activeTab === 'control' 
              ? 'bg-black text-[#EBB400] border-black shadow-[2px_2px_0px_0px_#C8102E]' 
              : 'bg-white text-black border-black hover:bg-gray-50'
          }`}
        >
          <BarChart3 className="w-4 h-4" /> Bracket Editor & Control
        </button>
        <button
          onClick={() => {
            if (!editingBracketId) {
              alert('Please select a bracket from the list below to manage details first!');
              return;
            }
            setActiveTab('contestants');
          }}
          className={`px-4 py-3 rounded-none text-xs font-black uppercase tracking-widest border-2 transition cursor-pointer flex items-center gap-2 ${
            !editingBracketId ? 'opacity-50 cursor-not-allowed' : ''
          } ${
            activeTab === 'contestants' 
              ? 'bg-black text-[#EBB400] border-black shadow-[2px_2px_0px_0px_#C8102E]' 
              : 'bg-white text-black border-black hover:bg-gray-50'
          }`}
        >
          <Users className="w-4 h-4" /> Contestants ({editingBracketId ? localContestants.length : 0})
        </button>
        <button
          onClick={() => setActiveTab('supabase')}
          className={`px-4 py-3 rounded-none text-xs font-black uppercase tracking-widest border-2 transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'supabase' 
              ? 'bg-black text-[#EBB400] border-black shadow-[2px_2px_0px_0px_#C8102E]' 
              : 'bg-white text-black border-black hover:bg-gray-50'
          }`}
        >
          <Globe className="w-4 h-4" /> Supabase Connection
        </button>
      </div>

      {/* ================= TAB 1: LIVE BRACKET CONTROL / EDITOR ================= */}
      {activeTab === 'control' && editingBracketId && (
        <div className="space-y-8">
          {/* Real-time stats header widget */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border-2 border-black p-4 rounded-none shadow-[4px_4px_0px_0px_#000000]">
              <span className="text-black/60 font-black uppercase text-[9px] tracking-wider">Total Votes Cast</span>
              <div className="text-3xl font-black text-black mt-1">{totalVotesCast.toLocaleString()}</div>
            </div>

            <div className="bg-white border-2 border-black p-4 rounded-none shadow-[4px_4px_0px_0px_#000000] md:col-span-2">
              <span className="text-black/60 font-black uppercase text-[9px] tracking-wider">Live Show Status</span>
              <div className="text-sm font-extrabold text-gray-800 mt-2">
                {activeMatchup ? (
                  <span className="flex items-center gap-2 text-green-600 font-black">
                    <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping" />
                    Matchup #{activeMatchup.id} ({activeMatchup.region}) is active & accepting listener votes!
                  </span>
                ) : (
                  <span className="text-amber-600 font-black">
                    All matchups are currently idle. Set a matchup active below to open live voting!
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Bracket Metadata Form */}
          <div className="bg-[#FAF8F5] border-4 border-black p-5 rounded-none shadow-[5px_5px_0px_0px_#000000]">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-[#C8102E] border-2 border-black rounded-none flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <h4 className="text-base font-black uppercase tracking-tight text-black">
                Edit Bracket Details & Copy
              </h4>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault();
              if (!editingBracketName.trim()) return;
              setBracketsLoading(true);
              const success = await api.updateBracketMetadata(
                editingBracketId, 
                editingBracketName, 
                editingBracketDescription,
                editingBracketGuideTitle,
                editingBracketGuideContent,
                editingBracketRegionsCount,
                editingBracketRegions
              );
              if (success) {
                alert('Bracket title, introductory copy, guide, and region setup updated successfully!');
                await loadBracketsList();
                await loadEditingBracketData(editingBracketId);
                onDataRefresh();
              } else {
                alert('Failed to update bracket details.');
              }
              setBracketsLoading(false);
            }} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label className="block text-[10px] font-black uppercase text-black/60 mb-1.5">Bracket Title</label>
                  <input
                    type="text"
                    value={editingBracketName}
                    onChange={(e) => setEditingBracketName(e.target.value)}
                    placeholder="Bracket Title"
                    className="w-full bg-white border-2 border-black rounded-none px-3.5 py-2 font-black text-xs text-black focus:outline-none"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black uppercase text-black/60 mb-1.5">Dynamic Introductory Copy</label>
                  <input
                    type="text"
                    value={editingBracketDescription}
                    onChange={(e) => setEditingBracketDescription(e.target.value)}
                    placeholder="Describe this bracket for the live stream audience..."
                    className="w-full bg-white border-2 border-black rounded-none px-3.5 py-2 font-bold text-xs text-black focus:outline-none"
                  />
                </div>
              </div>

              {/* Region Settings Section */}
              <div className="border-t-2 border-dashed border-black/10 pt-4">
                <h5 className="text-[10px] font-black uppercase text-black mb-3">Region Setup & Supporting Copy</h5>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="md:col-span-1">
                    <label className="block text-[10px] font-black uppercase text-black/60 mb-1.5">Number of Regions</label>
                    <select
                      value={editingBracketRegionsCount}
                      onChange={(e) => {
                        const newCount = parseInt(e.target.value, 10);
                        setEditingBracketRegionsCount(newCount);
                        
                        const defaultRegions = [
                          { name: 'Peachtree', description: 'Wings, diners, and iconic southern flavor hubs.' },
                          { name: 'Buckhead', description: 'Atlanta hip-hop, trap trailblazers, and R&B legends.' },
                          { name: 'Midtown', description: 'Piedmont Park, stadiums, and city skyline hotspots.' },
                          { name: 'Cascade', description: 'Unique lingo, dance crazes, and neighborhood culture.' }
                        ];
                        
                        const updated = [...editingBracketRegions];
                        if (updated.length < newCount) {
                          for (let i = updated.length; i < newCount; i++) {
                            updated.push(defaultRegions[i] || { name: `Region ${i + 1}`, description: '' });
                          }
                        }
                        setEditingBracketRegions(updated.slice(0, newCount));
                      }}
                      className="w-full bg-white border-2 border-black rounded-none px-3.5 py-2 font-black text-xs text-black focus:outline-none"
                    >
                      <option value={4}>4 Regions (Default)</option>
                      <option value={2}>2 Regions</option>
                      <option value={1}>1 Region (Bypass Region Logic)</option>
                    </select>
                  </div>
                </div>

                {editingBracketRegionsCount > 1 && (
                  <div className="space-y-3">
                    {editingBracketRegions.map((reg, idx) => (
                      <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-4 border-l-4 border-black pl-3 py-1">
                        <div>
                          <label className="block text-[10px] font-black uppercase text-black/60 mb-1">
                            Region {idx + 1} Name
                          </label>
                          <input
                            type="text"
                            value={reg.name}
                            onChange={(e) => {
                              const updated = [...editingBracketRegions];
                              updated[idx] = { ...updated[idx], name: e.target.value };
                              setEditingBracketRegions(updated);
                            }}
                            placeholder={`e.g. Region ${idx + 1}`}
                            className="w-full bg-white border-2 border-black rounded-none px-3.5 py-1.5 font-extrabold text-xs text-black focus:outline-none"
                            required
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-[10px] font-black uppercase text-black/60 mb-1">
                            Supporting Copy / Description
                          </label>
                          <input
                            type="text"
                            value={reg.description}
                            onChange={(e) => {
                              const updated = [...editingBracketRegions];
                              updated[idx] = { ...updated[idx], description: e.target.value };
                              setEditingBracketRegions(updated);
                            }}
                            placeholder="Describe this region's theme..."
                            className="w-full bg-white border-2 border-black rounded-none px-3.5 py-1.5 font-bold text-xs text-black focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {editingBracketRegionsCount === 1 && (
                  <p className="text-xs text-black/60 font-black italic">
                    💡 Single region bracket. Regional overview cards will be bypassed and the full single-region tree will render directly.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t-2 border-dashed border-black/10 pt-4">
                <div className="md:col-span-1">
                  <label className="block text-[10px] font-black uppercase text-black/60 mb-1.5">Guide Widget Title</label>
                  <input
                    type="text"
                    value={editingBracketGuideTitle}
                    onChange={(e) => setEditingBracketGuideTitle(e.target.value)}
                    placeholder="e.g. How is the bracket advanced?"
                    className="w-full bg-white border-2 border-black rounded-none px-3.5 py-2 font-black text-xs text-black focus:outline-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black uppercase text-black/60 mb-1.5">Guide Widget Content</label>
                  <textarea
                    value={editingBracketGuideContent}
                    onChange={(e) => setEditingBracketGuideContent(e.target.value)}
                    placeholder="Provide explanation on how advanced rules/updates work on the bracket..."
                    rows={2}
                    className="w-full bg-white border-2 border-black rounded-none px-3.5 py-2 font-bold text-xs text-black focus:outline-none resize-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-black hover:bg-gray-800 text-[#EBB400] text-[10px] font-black uppercase px-6 py-2.5 rounded-none border-2 border-black cursor-pointer shadow-[2px_2px_0px_0px_#C8102E]"
                >
                  Save Bracket & Guide Details
                </button>
              </div>
            </form>
          </div>

          {/* Active / Pending Matches Manager */}
          <div>
            <h4 className="text-lg font-black uppercase tracking-tight text-black mb-4">
              Matchup Scheduler & State Advancement
            </h4>
            
            <div className="overflow-x-auto border-4 border-black rounded-none bg-white shadow-[6px_6px_0px_0px_#000000]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-black border-b-2 border-black text-xs font-black text-white uppercase tracking-wider">
                    <th className="p-3.5">ID</th>
                    <th className="p-3.5">Round</th>
                    <th className="p-3.5">Region</th>
                    <th className="p-3.5">Contestant A</th>
                    <th className="p-3.5">Contestant B</th>
                    <th className="p-3.5">Live Votes (A/B)</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-black/10 text-sm font-bold">
                  {localMatchups.map(m => {
                    const cA = localContestants.find(c => c.id === m.contestant_a_id);
                    const cB = localContestants.find(c => c.id === m.contestant_b_id);

                    // Calculations
                    const totalVotes = m.votes_a + m.votes_b;
                    const pctA = totalVotes > 0 ? Math.round((m.votes_a / totalVotes) * 100) : 50;
                    const pctB = totalVotes > 0 ? 100 - pctA : 50;

                    return (
                      <tr key={m.id} className={m.is_active ? 'bg-amber-100/60' : ''}>
                        <td className="p-3.5 text-xs font-mono text-black font-black">#{m.id}</td>
                        <td className="p-3.5 text-xs text-black/60 font-black">R{m.round}</td>
                        <td className="p-3.5 text-xs">
                          <span className="bg-[#EBB400] text-black border border-black px-2.5 py-0.5 rounded-none text-[9px] font-black uppercase">
                            {m.region}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <span className={m.winner_id === m.contestant_a_id ? 'text-green-600 font-black' : 'text-black font-extrabold'}>
                            {cA ? cA.name : 'TBD'}
                          </span>
                          {cA && <span className="text-[10px] text-black/40 font-black ml-1">({cA.seed})</span>}
                        </td>
                        <td className="p-3.5">
                          <span className={m.winner_id === m.contestant_b_id ? 'text-green-600 font-black' : 'text-black font-extrabold'}>
                            {cB ? cB.name : 'TBD'}
                          </span>
                          {cB && <span className="text-[10px] text-black/40 font-black ml-1">({cB.seed})</span>}
                        </td>
                        <td className="p-3.5 text-xs">
                          {totalVotes > 0 ? (
                            <div className="flex flex-col gap-1 w-24">
                              <div className="flex justify-between font-black text-[9px] text-black">
                                <span>{pctA}%</span>
                                <span>{pctB}%</span>
                              </div>
                              <div className="h-2 w-full bg-gray-200 border border-black rounded-none overflow-hidden flex">
                                <div className="bg-[#C8102E] h-full" style={{ width: `${pctA}%` }} />
                                <div className="bg-[#EBB400] h-full" style={{ width: `${pctB}%` }} />
                              </div>
                              <span className="text-[9px] text-black/60 font-black">{totalVotes} votes</span>
                            </div>
                          ) : (
                            <span className="text-black/40 text-xs font-black">0 votes</span>
                          )}
                        </td>
                        <td className="p-3.5 flex items-center gap-1.5 flex-wrap">
                          {/* Toggle Active Switch */}
                          {!m.is_closed && m.contestant_a_id && m.contestant_b_id && (
                            m.is_active ? (
                              <button
                                onClick={() => handleToggleMatchupActive(m.id, m.is_active)}
                                className="text-[9px] font-black uppercase px-2.5 py-1.5 rounded-none border border-black cursor-pointer shadow-[1px_1px_0px_0px_#000000] flex items-center gap-1 bg-red-500 text-white hover:bg-red-600 h-[26px]"
                              >
                                <Square className="w-2.5 h-2.5" /> Stop Voting
                              </button>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={matchupTimers[m.id] || 0}
                                  onChange={(e) => setMatchupTimers(prev => ({ ...prev, [m.id]: parseInt(e.target.value, 10) }))}
                                  className="bg-white border-2 border-black text-[9px] font-black uppercase px-1 py-0.5 rounded-none focus:outline-none h-[26px]"
                                >
                                  <option value={0}>Manual</option>
                                  <option value={30}>30 Sec</option>
                                  <option value={60}>1 Min</option>
                                  <option value={120}>2 Min</option>
                                  <option value={300}>5 Min</option>
                                  <option value={600}>10 Min</option>
                                </select>
                                <button
                                  onClick={() => handleToggleMatchupActive(m.id, m.is_active, matchupTimers[m.id] || 0)}
                                  className="bg-green-500 hover:bg-[#EBB400] hover:text-black text-white text-[9px] font-black uppercase px-2.5 py-1.5 rounded-none border border-black cursor-pointer shadow-[1px_1px_0px_0px_#000000] flex items-center gap-1 h-[26px]"
                                >
                                  <Play className="w-2.5 h-2.5 animate-pulse" /> Go Live
                                </button>
                              </div>
                            )
                          )}

                          {/* Quick manual win triggers */}
                          {!m.is_closed && m.contestant_a_id && m.contestant_b_id && (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleAdvanceWinner(m.id, m.contestant_a_id!)}
                                className="bg-white hover:bg-[#EBB400] hover:text-black text-[9px] font-black uppercase px-2.5 py-1 rounded-none border border-black cursor-pointer shadow-[1px_1px_0px_0px_#000000]"
                              >
                                Win A
                              </button>
                              <button
                                onClick={() => handleAdvanceWinner(m.id, m.contestant_b_id!)}
                                className="bg-white hover:bg-[#EBB400] hover:text-black text-[9px] font-black uppercase px-2.5 py-1 rounded-none border border-black cursor-pointer shadow-[1px_1px_0px_0px_#000000]"
                              >
                                Win B
                              </button>
                            </div>
                          )}

                          {m.is_closed && (
                            <span className="text-[10px] bg-green-50 text-green-700 px-2.5 py-1.5 rounded-none font-black border border-green-200 flex items-center gap-1">
                              <Award className="w-3.5 h-3.5" /> Resolved
                            </span>
                          )}

                          {!m.contestant_a_id && !m.contestant_b_id && (
                            <span className="text-[10px] text-black/40 italic font-black">Waiting parent nodes</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: BRACKET MANAGER (TOURNAMENT DASHBOARD) ================= */}
      {activeTab === 'brackets' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Create Bracket Card */}
            <div className="bg-white border-4 border-black p-5 rounded-none shadow-[5px_5px_0px_0px_#000000]">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-[#EBB400] border-2 border-black rounded-none flex items-center justify-center">
                  <Plus className="w-4 h-4 text-black" />
                </div>
                <h4 className="text-base font-black uppercase tracking-tight text-black">
                  Create New Bracket
                </h4>
              </div>

              <p className="text-xs text-gray-700 font-bold leading-relaxed mb-4">
                Create a draft tournament bracket. This initiates the bracket in a <strong>Draft state</strong>, completely hidden from the public front-end listeners so you can build and set up matches in private!
              </p>

              <form onSubmit={handleCreateBracket} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black uppercase text-black/60 mb-1.5">Bracket Title</label>
                  <input
                    type="text"
                    value={newBracketName}
                    onChange={(e) => setNewBracketName(e.target.value)}
                    placeholder="e.g. Slang & Eats Clashes 2026"
                    className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-3.5 py-2.5 font-black text-sm text-black focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-black/60 mb-1.5">Bracket Size</label>
                  <select
                    value={newBracketSize}
                    onChange={(e) => setNewBracketSize(parseInt(e.target.value, 10))}
                    className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-3.5 py-2.5 font-black text-sm text-black focus:outline-none"
                  >
                    <option value={64}>64 Contestants (4 Regions of 16)</option>
                    <option value={32}>32 Contestants (4 Regions of 8)</option>
                    <option value={16}>16 Contestants (4 Regions of 4)</option>
                    <option value={8}>8 Contestants (4 Regions of 2)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-black/60 mb-1.5">Introductory Description</label>
                  <textarea
                    value={newBracketDescription}
                    onChange={(e) => setNewBracketDescription(e.target.value)}
                    placeholder="Describe this bracket for the live stream audience..."
                    rows={3}
                    className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-3.5 py-2.5 font-bold text-xs text-black focus:outline-none"
                  />
                </div>

                <div className="flex items-start gap-2 pt-1 pb-1">
                  <input
                    id="newBracketUsePlaceholdersSidebar"
                    type="checkbox"
                    checked={newBracketUsePlaceholders}
                    onChange={(e) => setNewBracketUsePlaceholders(e.target.checked)}
                    className="mt-0.5 accent-black h-4 w-4 rounded-none border-2 border-black cursor-pointer"
                  />
                  <div className="flex flex-col">
                    <label htmlFor="newBracketUsePlaceholdersSidebar" className="text-[11px] font-black uppercase text-black leading-tight cursor-pointer select-none">
                      Initialize with blank contestants
                    </label>
                    <span className="text-[9px] font-bold text-[#C8102E] mt-0.5 uppercase">
                      Recommended: starts with fresh slots to add new contestants
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={bracketsLoading}
                  className="w-full bg-black hover:bg-gray-800 text-[#EBB400] text-xs font-black uppercase py-3.5 rounded-none border-2 border-black cursor-pointer shadow-[2px_2px_0px_0px_#C8102E] disabled:opacity-55"
                >
                  {bracketsLoading ? 'Creating Bracket...' : 'Create Background Draft'}
                </button>
              </form>
            </div>

            {/* List of Brackets Card */}
            <div className="lg:col-span-2 border-4 border-black rounded-none bg-white shadow-[5px_5px_0px_0px_#000000] p-5">
              <h4 className="text-base font-black uppercase tracking-tight text-black border-b-2 border-black pb-2 mb-4">
                Saved Show Brackets
              </h4>

              {bracketsLoading && brackets.length === 0 ? (
                <div className="text-center py-8 font-black uppercase tracking-wider text-black text-xs animate-pulse">
                  Syncing with Backend Database...
                </div>
              ) : (
                <div className="space-y-4">
                  {brackets.map(b => (
                    <div 
                      key={b.id} 
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border-2 border-black rounded-none transition ${
                        b.status === 'active' 
                          ? 'bg-[#F5F5DC] border-[#C8102E] shadow-[3px_3px_0px_0px_#C8102E]' 
                          : 'bg-[#FAF8F5] shadow-[2px_2px_0px_0px_#000000] hover:bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h5 className="font-black text-base text-black">{b.name}</h5>
                          {b.status === 'active' && (
                            <span className="text-[9px] bg-green-600 border border-black text-white font-black px-2 py-0.5 rounded-none uppercase">
                              Active Live
                            </span>
                          )}
                          {b.status === 'draft' && (
                            <span className="text-[9px] bg-yellow-600 border border-black text-white font-black px-2 py-0.5 rounded-none uppercase">
                              Draft
                            </span>
                          )}
                          {b.status === 'archived' && (
                            <span className="text-[9px] bg-gray-600 border border-black text-white font-black px-2 py-0.5 rounded-none uppercase">
                              Archived
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-black/60 font-black mt-1">
                          Created: {new Date(b.created_at).toLocaleDateString()} at {new Date(b.created_at).toLocaleTimeString()}
                        </p>
                        <div className="flex gap-3 mt-2 text-[10px] font-black text-black/70">
                          <span>🎤 {b.contestants_count} Contestants</span>
                          <span>•</span>
                          <span>🗳️ {b.votes_count} Votes Recorded</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                          onClick={() => {
                            setEditingBracketId(b.id);
                            setActiveTab('control');
                          }}
                          className="bg-black hover:bg-gray-800 text-[#EBB400] border-2 border-black text-[10px] font-black uppercase py-2 px-3 rounded-none cursor-pointer shadow-[1px_1px_0px_0px_#000000] flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Manage & Edit
                        </button>

                        {b.status !== 'active' && (
                          <>
                            <button
                              onClick={() => handleSelectBracket(b.id)}
                              className="bg-[#EBB400] hover:bg-amber-400 border-2 border-black text-black text-[10px] font-black uppercase py-2 px-3 rounded-none cursor-pointer shadow-[1px_1px_0px_0px_#000000]"
                            >
                              Make Active
                            </button>
                            <button
                              onClick={() => handleDeleteBracket(b.id, b.name)}
                              className="bg-white hover:bg-rose-50 border-2 border-[#C8102E] text-[#C8102E] text-[10px] font-black uppercase py-2 px-3 rounded-none cursor-pointer shadow-[1px_1px_0px_0px_#000000]"
                            >
                              Delete
                            </button>
                          </>
                        )}

                        {b.status === 'active' && (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleUpdateStatus(b.id, 'archived')}
                              className="bg-gray-200 hover:bg-gray-300 border-2 border-black text-black text-[10px] font-black uppercase py-2 px-3 rounded-none cursor-pointer shadow-[1px_1px_0px_0px_#000000]"
                            >
                              Archive
                            </button>
                            <span className="text-[10px] bg-black text-white px-3 py-2 border border-black rounded-none font-black uppercase">
                              Currently Active
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: CONTESTANT CARDS SETUP ================= */}
      {activeTab === 'contestants' && editingBracketId && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Edit / Create Form */}
          <div className="bg-white border-4 border-black p-5 rounded-none shadow-[5px_5px_0px_0px_#000000] h-fit">
            <h4 className="text-base font-black uppercase tracking-tight text-black border-b-2 border-black pb-2 mb-4">
              {editContestantId ? 'Edit Contestant Card' : 'Create New Contestant'}
            </h4>
            
            <form onSubmit={handleSaveContestant} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase text-black/60 mb-1">Contestant Name</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Lemon Pepper Wet"
                  className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-3.5 py-2.5 font-black text-sm text-black focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-black/60 mb-1">Photo Image URL</label>
                  <input
                    type="text"
                    value={formPhoto}
                    onChange={(e) => setFormPhoto(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-3.5 py-2.5 font-black text-sm text-black focus:outline-none"
                  />
                </div>

                {/* Public Images Bucket Drag & Drop Upload Container */}
                <div>
                  <label className="block text-[10px] font-black uppercase text-black/60 mb-1.5">Or Upload Real Image to Local Bucket</label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragOver(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleImageFileChange(file);
                    }}
                    onClick={() => {
                      const input = document.getElementById('image-file-input');
                      if (input) input.click();
                    }}
                    className={`border-2 border-dashed rounded-none p-5 text-center cursor-pointer transition-all ${
                      isDragOver 
                        ? 'border-[#C8102E] bg-[#C8102E]/5' 
                        : 'border-black hover:border-[#C8102E] bg-[#FAF8F5] hover:bg-[#FAF8F5]/80'
                    }`}
                  >
                    <input
                      id="image-file-input"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageFileChange(file);
                      }}
                      className="hidden"
                    />
                    
                    {imageUploading ? (
                      <div className="flex flex-col items-center justify-center space-y-2 py-2">
                        <RefreshCw className="w-6 h-6 text-black animate-spin" />
                        <span className="text-xs font-black uppercase text-black">Uploading Image to Bucket...</span>
                      </div>
                    ) : (
                      <div className="space-y-2 py-1">
                        <div className="text-xs font-black uppercase text-black">
                          Drag & drop real image here, or <span className="text-[#C8102E] underline">browse files</span>
                        </div>
                        <p className="text-[10px] font-bold text-black/60">
                          Supports PNG, JPG, WEBP, GIF up to 8MB
                        </p>
                      </div>
                    )}
                  </div>

                  {imageUploadError && (
                    <p className="text-[10px] font-bold text-[#C8102E] mt-1.5">
                      ⚠️ {imageUploadError}
                    </p>
                  )}

                  {formPhoto && (
                    <div className="mt-3 p-2 bg-white border-2 border-black flex items-center gap-3">
                      <div className="w-12 h-12 border border-black/20 flex-shrink-0 bg-gray-100 flex items-center justify-center overflow-hidden">
                        <img 
                          src={formPhoto} 
                          alt="Preview" 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            console.warn("Preview load error");
                          }}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-black uppercase text-black/60 leading-none">Selected/Uploaded Photo</div>
                        <div className="text-[11px] font-bold text-black truncate mt-1">{formPhoto}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormPhoto('')}
                        className="text-[10px] font-black uppercase text-[#C8102E] hover:underline cursor-pointer px-2 py-1"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-black/60 mb-1">Seed (1 - 16)</label>
                  <input
                    type="number"
                    min={1}
                    max={16}
                    value={formSeed}
                    onChange={(e) => setFormSeed(Number(e.target.value))}
                    className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-3.5 py-2.5 font-black text-sm text-black focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-black/60 mb-1">Region</label>
                  <select
                    value={formRegion}
                    onChange={(e) => setFormRegion(e.target.value as any)}
                    className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-3.5 py-2.5 font-black text-sm text-black focus:outline-none"
                  >
                    <option value="Peachtree">Peachtree</option>
                    <option value="Buckhead">Buckhead</option>
                    <option value="Midtown">Midtown</option>
                    <option value="Cascade">Cascade</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-black hover:bg-gray-800 text-[#EBB400] text-xs font-black uppercase py-3 rounded-none border-2 border-black cursor-pointer shadow-[2px_2px_0px_0px_#C8102E]"
                >
                  {editContestantId ? 'Save Changes' : 'Add Contestant'}
                </button>
                {editContestantId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditContestantId(null);
                      setFormName('');
                      setFormPhoto('');
                    }}
                    className="bg-gray-200 hover:bg-gray-300 border-2 border-black text-black text-xs font-black uppercase py-3 px-4 rounded-none cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* List of contestants */}
          <div className="lg:col-span-2 border-4 border-black rounded-none bg-white shadow-[5px_5px_0px_0px_#000000] max-h-[500px] overflow-y-auto p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b-2 border-black pb-2 mb-4">
              <h4 className="text-base font-black uppercase tracking-tight text-black">
                Registered Teams & Seeding List
              </h4>
              <button
                type="button"
                onClick={() => {
                  triggerConfirm(
                    "Are you absolutely sure you want to delete and reset all contestants and matchups for this bracket? This action is irreversible!",
                    async () => {
                      setBracketsLoading(true);
                      try {
                        const success = await api.clearAllContestants(editingBracketId);
                        if (success) {
                          triggerAlert("All contestants and matchups successfully cleared!", "Success", "success");
                          await loadEditingBracketData(editingBracketId);
                          onDataRefresh();
                        } else {
                          triggerAlert("Failed to clear contestants.", "Error", "error");
                        }
                      } catch (err) {
                        console.error(err);
                        triggerAlert("An error occurred while clearing contestants.", "Error", "error");
                      }
                      setBracketsLoading(false);
                    },
                    "Reset Contestants",
                    true
                  );
                }}
                className="bg-[#C8102E] hover:bg-black hover:text-white text-white text-[10px] font-black uppercase px-4 py-2 rounded-none border-2 border-black cursor-pointer shadow-[3px_3px_0px_0px_#000000] self-start sm:self-auto active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_0px_#000000] transition-all duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#C8102E] focus:ring-offset-2 flex items-center gap-1"
              >
                🗑️ Delete & Reset All Contestants
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {localContestants.map(c => (
                <div key={c.id} className="flex items-center gap-3 bg-[#FAF8F5] border-2 border-black rounded-none p-3 relative shadow-[2px_2px_0px_0px_#000000]">
                  <div className="w-12 h-12 bg-white border border-black rounded-none overflow-hidden flex-shrink-0">
                    {c.photo_url ? (
                      <img src={c.photo_url} alt={c.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="w-full h-full flex items-center justify-center font-black text-black/30 text-xs">🎤</span>
                    )}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <h5 className="font-black text-sm text-black truncate">{c.name}</h5>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className="text-[9px] bg-[#EBB400] text-black border border-black px-2 py-0.5 rounded-none font-black uppercase">
                        {c.region}
                      </span>
                      <span className="text-[10px] text-black/60 font-black">
                        Seed #{c.seed}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button
                      onClick={() => handleSelectContestantForEdit(c)}
                      title="Edit Contestant"
                      className="p-2 bg-white border-2 border-black rounded-none text-black hover:text-[#C8102E] hover:border-[#C8102E] transition flex items-center justify-center cursor-pointer shadow-[1px_1px_0px_0px_#000000]"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteContestant(c.id)}
                      title="Delete Contestant"
                      className="p-2 bg-white border-2 border-[#C8102E] rounded-none text-[#C8102E] hover:bg-[#C8102E] hover:text-white transition flex items-center justify-center cursor-pointer shadow-[1px_1px_0px_0px_#C8102E]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ================= TAB 3: SUPABASE CONNECTION ================= */}
      {activeTab === 'supabase' && (
        <div className="max-w-2xl">
          <div className="bg-white border-4 border-black p-6 rounded-none shadow-[6px_6px_0px_0px_#000000]">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-[#EBB400] border-2 border-black rounded-none flex items-center justify-center">
                <Database className="w-4 h-4 text-black" />
              </div>
              <h3 className="text-lg font-black uppercase tracking-tighter text-black">
                Direct Supabase Connection Settings
              </h3>
            </div>

            <p className="text-xs text-black/70 font-bold leading-relaxed mb-6">
              Connect this tournament application directly to your live production Supabase instance!
              Simply insert your Project credentials below. They are saved in your local web storage browser space,
              so your application stays live even after sandbox edits.
            </p>

            <form onSubmit={handleSaveDbSettings} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase text-black/60 mb-1.5">Supabase API URL</label>
                <input
                  type="url"
                  value={dbUrl}
                  onChange={(e) => setDbUrl(e.target.value)}
                  placeholder="https://yourprojectid.supabase.co"
                  className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-4 py-3 font-black text-sm text-black focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-black/60 mb-1.5">Supabase PUBLIC Anon Key</label>
                <input
                  type="password"
                  value={dbKey}
                  onChange={(e) => setDbKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-4 py-3 font-black text-sm text-black focus:outline-none"
                  required
                />
              </div>

              <div className="flex items-center gap-3 pt-3">
                <button
                  type="submit"
                  className="bg-black hover:bg-gray-800 text-[#EBB400] text-xs font-black uppercase py-3.5 px-6 rounded-none border-2 border-black cursor-pointer shadow-[3px_3px_0px_0px_#C8102E]"
                >
                  Save & Apply Live Connection
                </button>
                {supabaseConfig.isCustomConfigured && (
                  <button
                    type="button"
                    onClick={clearSupabaseConfig}
                    className="bg-white border-2 border-[#C8102E] text-[#C8102E] text-xs font-black uppercase py-3.5 px-6 rounded-none hover:bg-rose-50 transition cursor-pointer shadow-[3px_3px_0px_0px_#000000]"
                  >
                    Disconnect Cloud (Use Offline Mock)
                  </button>
                )}
              </div>
            </form>

            <div className="mt-8 bg-[#FAF8F5] rounded-none border-4 border-black p-4 shadow-[4px_4px_0px_0px_#000000]">
              <span className="text-[9px] bg-green-500 border border-black text-white font-black uppercase px-2 py-0.5 rounded-none">Current Connection Status</span>
              <div className="mt-2 text-xs font-bold space-y-1.5 text-gray-800">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${supabaseConfig.isCustomConfigured ? 'bg-green-500' : 'bg-amber-500'}`} />
                  <span>Mode: <span className="font-black text-black">{supabaseConfig.isCustomConfigured ? 'Live Cloud Sync' : 'Offline Local Storage (Fallback)'}</span></span>
                </div>
                <div>📡 URL Host: <span className="font-mono text-gray-600 font-extrabold">{supabaseConfig.supabaseUrl || 'None'}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create New Bracket Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_#000000] w-full max-w-md relative animate-in fade-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => {
                setIsCreateModalOpen(false);
                setNewBracketName('');
              }}
              className="absolute top-4 right-4 text-black hover:text-[#C8102E] font-black text-xl bg-white border-2 border-black w-8 h-8 flex items-center justify-center cursor-pointer shadow-[2px_2px_0px_0px_#000000] hover:translate-y-[-1px]"
            >
              ×
            </button>
            
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 bg-[#EBB400] border-2 border-black rounded-none flex items-center justify-center shadow-[2px_2px_0px_0px_#000000]">
                <Plus className="w-5 h-5 text-black" />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tighter text-black">
                Create New Tournament Bracket
              </h3>
            </div>

            <p className="text-xs text-gray-700 font-extrabold leading-relaxed mb-6">
              Create a draft tournament bracket. This initiates the bracket in a <strong className="text-black">Draft state</strong>, completely hidden from public front-end listeners so you can build and set up matches in private!
            </p>

            <form onSubmit={handleCreateBracket} className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-black mb-1.5">Bracket Title</label>
                <input
                  type="text"
                  value={newBracketName}
                  onChange={(e) => setNewBracketName(e.target.value)}
                  placeholder="e.g. Slang & Eats Clashes 2026"
                  className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-4 py-3 font-black text-sm text-black focus:outline-none focus:border-[#C8102E]"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-black mb-1.5">Bracket Size</label>
                <select
                  value={newBracketSize}
                  onChange={(e) => setNewBracketSize(parseInt(e.target.value, 10))}
                  className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-4 py-3 font-black text-sm text-black focus:outline-none focus:border-[#C8102E]"
                >
                  <option value={64}>64 Contestants (4 Regions of 16)</option>
                  <option value={32}>32 Contestants (4 Regions of 8)</option>
                  <option value={16}>16 Contestants (4 Regions of 4)</option>
                  <option value={8}>8 Contestants (4 Regions of 2)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-black mb-1.5">Introductory Description</label>
                <textarea
                  value={newBracketDescription}
                  onChange={(e) => setNewBracketDescription(e.target.value)}
                  placeholder="Describe this bracket for the live stream audience..."
                  rows={2}
                  className="w-full bg-[#FAF8F5] border-2 border-black rounded-none px-4 py-2.5 font-bold text-xs text-black focus:outline-none focus:border-[#C8102E]"
                />
              </div>

              <div className="flex items-start gap-2 pt-1 pb-1">
                <input
                  id="newBracketUsePlaceholdersModal"
                  type="checkbox"
                  checked={newBracketUsePlaceholders}
                  onChange={(e) => setNewBracketUsePlaceholders(e.target.checked)}
                  className="mt-0.5 accent-black h-4 w-4 rounded-none border-2 border-black cursor-pointer"
                />
                <div className="flex flex-col">
                  <label htmlFor="newBracketUsePlaceholdersModal" className="text-[11px] font-black uppercase text-black leading-tight cursor-pointer select-none">
                    Initialize with blank contestants
                  </label>
                  <span className="text-[9px] font-bold text-[#C8102E] mt-0.5 uppercase">
                    Recommended: starts with fresh slots to add new contestants
                  </span>
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setNewBracketName('');
                  }}
                  className="flex-1 bg-white hover:bg-gray-100 text-black text-xs font-black uppercase py-3.5 rounded-none border-2 border-black transition shadow-[2px_2px_0px_0px_#000000] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bracketsLoading}
                  className="flex-1 bg-black hover:bg-gray-800 text-[#EBB400] text-xs font-black uppercase py-3.5 rounded-none border-2 border-black transition cursor-pointer shadow-[2px_2px_0px_0px_#C8102E] disabled:opacity-55"
                >
                  {bracketsLoading ? 'Creating...' : 'Create Draft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Contestant Confirmation Modal */}
      {contestantToDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-white rounded-none border-4 border-black p-6 md:p-8 max-w-md w-full shadow-[8px_8px_0px_0px_#C8102E] relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-2 bg-[#C8102E]" />
            
            <div className="w-12 h-12 bg-[#C8102E] border-2 border-black rounded-none flex items-center justify-center mb-6 shadow-[2px_2px_0px_0px_#000000]">
              <Trash2 className="w-6 h-6 text-white" />
            </div>

            <h3 className="text-xl font-black uppercase text-black tracking-tight mb-2">
              Confirm Delete Contestant
            </h3>
            
            <p className="text-xs font-bold text-gray-700 leading-relaxed mb-6">
              Are you sure you want to delete <span className="text-[#C8102E] font-black underline">"{localContestants.find(c => c.id === contestantToDeleteId)?.name || 'this contestant'}"</span>? 
              This will permanently remove them from the tournament and clear any active matchup references.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setContestantToDeleteId(null)}
                className="flex-1 bg-white hover:bg-gray-100 text-black text-xs font-black uppercase py-3.5 rounded-none border-2 border-black transition shadow-[2px_2px_0px_0px_#000000] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteContestant}
                className="flex-1 bg-[#C8102E] hover:bg-[#A60D24] text-white text-xs font-black uppercase py-3.5 rounded-none border-2 border-black transition cursor-pointer shadow-[2px_2px_0px_0px_#000000]"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Confirm Modal */}
      {confirmConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_#000000] w-full max-w-md relative animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2.5 mb-4">
              <div className={`w-10 h-10 ${confirmConfig.isDestructive ? 'bg-[#C8102E]' : 'bg-[#EBB400]'} border-2 border-black rounded-none flex items-center justify-center shadow-[2px_2px_0px_0px_#000000] flex-shrink-0`}>
                <AlertTriangle className={`w-5 h-5 ${confirmConfig.isDestructive ? 'text-white' : 'text-black'}`} />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tighter text-black">
                {confirmConfig.title}
              </h3>
            </div>
            <p className="text-xs text-gray-700 font-extrabold leading-relaxed mb-6">
              {confirmConfig.message}
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmConfig(null)}
                className="flex-1 bg-white hover:bg-gray-100 text-black text-xs font-black uppercase py-3 rounded-none border-2 border-black cursor-pointer shadow-[2px_2px_0px_0px_#000000]"
              >
                {confirmConfig.cancelText || 'Cancel'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const callback = confirmConfig.onConfirm;
                  setConfirmConfig(null);
                  await callback();
                }}
                className={`flex-1 ${confirmConfig.isDestructive ? 'bg-[#C8102E] hover:bg-red-800 text-white' : 'bg-black hover:bg-gray-800 text-[#EBB400]'} text-xs font-black uppercase py-3 rounded-none border-2 border-black cursor-pointer shadow-[2px_2px_0px_0px_#000000]`}
              >
                {confirmConfig.confirmText || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Alert Modal */}
      {alertConfig && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_#000000] w-full max-w-sm relative animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2.5 mb-4">
              <div className={`w-10 h-10 ${alertConfig.type === 'success' ? 'bg-green-500' : alertConfig.type === 'error' ? 'bg-[#C8102E]' : 'bg-blue-500'} border-2 border-black rounded-none flex items-center justify-center shadow-[2px_2px_0px_0px_#000000] flex-shrink-0`}>
                {alertConfig.type === 'success' ? (
                  <Check className="w-5 h-5 text-white" />
                ) : alertConfig.type === 'error' ? (
                  <AlertTriangle className="w-5 h-5 text-white" />
                ) : (
                  <Info className="w-5 h-5 text-white" />
                )}
              </div>
              <h3 className="text-lg font-black uppercase tracking-tighter text-black">
                {alertConfig.title}
              </h3>
            </div>
            <p className="text-xs text-gray-700 font-extrabold leading-relaxed mb-6">
              {alertConfig.message}
            </p>
            <button
              type="button"
              onClick={() => setAlertConfig(null)}
              className="w-full bg-black hover:bg-gray-800 text-white text-xs font-black uppercase py-3 rounded-none border-2 border-black cursor-pointer shadow-[2px_2px_0px_0px_#000000]"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
