interface GrowingTreeProps {
  progress: number // 0..1
  wilted?: boolean
  size?: number
}

/**
 * Pohon garis tunggal yang "digambar" mengikuti progress sesi lewat
 * animasi stroke-dashoffset. Batang tumbuh dulu, baru dahan-dahan
 * dan dedaunan menyusul saat progress makin tinggi.
 */
export function GrowingTree({ progress, wilted = false, size = 220 }: GrowingTreeProps) {
  const p = Math.max(0, Math.min(1, progress))

  // batang: tumbuh di 0-30% progress
  const trunkP = Math.min(p / 0.3, 1)
  // dahan: muncul di 25-70% progress
  const branchP = Math.max(0, Math.min((p - 0.25) / 0.45, 1))
  // dedaunan (opacity mengembang): 55-100%
  const leafP = Math.max(0, Math.min((p - 0.55) / 0.45, 1))

  const trunkLen = 90
  const branchLen = 60

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={`growing-tree${wilted ? ' growing-tree--wilted' : ''}`}
    >
      {/* tanah */}
      <line x1="30" y1="175" x2="170" y2="175" className="tree-ground" />

      <g style={{ transformOrigin: '100px 175px' }} className="tree-wilt-group">
        {/* batang */}
        <line
          x1="100"
          y1="175"
          x2="100"
          y2="85"
          className="tree-trunk"
          strokeDasharray={trunkLen}
          strokeDashoffset={trunkLen * (1 - trunkP)}
        />
        {/* dahan kiri */}
        <line
          x1="100"
          y1="130"
          x2="60"
          y2="95"
          className="tree-branch"
          strokeDasharray={branchLen}
          strokeDashoffset={branchLen * (1 - branchP)}
        />
        {/* dahan kanan */}
        <line
          x1="100"
          y1="115"
          x2="145"
          y2="80"
          className="tree-branch"
          strokeDasharray={branchLen}
          strokeDashoffset={branchLen * (1 - branchP)}
        />
        {/* dahan tengah kecil */}
        <line
          x1="100"
          y1="100"
          x2="115"
          y2="60"
          className="tree-branch"
          strokeDasharray={branchLen}
          strokeDashoffset={branchLen * (1 - branchP)}
        />
        {/* dedaunan - lingkaran-lingkaran lembut */}
        <g className="tree-leaves" style={{ opacity: leafP }}>
          <circle cx="100" cy="75" r="26" />
          <circle cx="58" cy="90" r="20" />
          <circle cx="145" cy="72" r="22" />
          <circle cx="115" cy="52" r="18" />
        </g>
      </g>
    </svg>
  )
}
