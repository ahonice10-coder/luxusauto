import { useMemo, useState } from 'react'
import { Eye, MoreHorizontal, Trash2, UserX, UserCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { useToast } from '../../context/ToastContext'
import { Seo } from '../../components/Seo'
import { EmptyState } from '../../components/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

function formatDate(value, locale) {
  if (!value) return '—'
  try {
    return new Date(value).toLocaleDateString(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return '—'
  }
}

function UserStatusBadge({ status, t }) {
  const tone = {
    active: 'bg-success/15 text-success border-success/20',
    suspended: 'bg-warning/15 text-warning border-warning/20',
  }
  const label = status === 'suspended' ? t('admin.userSuspended') : t('admin.userActive')
  return (
    <Badge variant="outline" className={cn('rounded-[6px] border', tone[status] || tone.active)}>
      {label}
    </Badge>
  )
}

export default function AdminUsersPage() {
  const { users, user: currentUser, suspendUser, removeUser } = useAuth()
  const { t, language } = useLanguage()
  const { toast } = useToast()
  const [selectedUser, setSelectedUser] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const locale = language === 'en' ? 'en-GB' : `${language}-${language.toUpperCase()}`
  const sortedUsers = useMemo(
    () => [...users].sort((a, b) => {
      if (a.role === 'admin' && b.role !== 'admin') return -1
      if (b.role === 'admin' && a.role !== 'admin') return 1
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
    }),
    [users],
  )

  const isProtected = (item) => item.role === 'admin' || item.id === currentUser?.id

  const handleSuspend = async (item) => {
    if (isProtected(item)) return
    setBusyId(item.id)
    try {
      const result = await suspendUser(item.id)
      if (!result?.ok) {
        toast(t('common.error'), 'danger')
        return
      }
      toast(
        item.status === 'suspended' ? t('admin.userReactivated') : t('admin.userSuspendedSuccess'),
        'success',
      )
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setBusyId(deleteTarget.id)
    try {
      const result = await removeUser(deleteTarget.id)
      if (!result?.ok) {
        toast(t('common.error'), 'danger')
        return
      }
      toast(t('admin.userDeleted'), 'success')
      if (selectedUser?.id === deleteTarget.id) setSelectedUser(null)
      setDeleteTarget(null)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div data-reveal>
      <Seo title={t('admin.users')} />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{t('admin.users')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('admin.usersHint')}</p>
        </div>
        <p className="text-sm text-muted-foreground">
          {sortedUsers.length} {t('admin.usersCountLabel')}
        </p>
      </div>

      <div className="mt-6 overflow-x-auto rounded-[6px] border border-border bg-card">
        {sortedUsers.length === 0 ? (
          <div className="p-8">
            <EmptyState title={t('admin.emptyUsers')} />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{t('admin.userColumn')}</TableHead>
                <TableHead className="hidden md:table-cell">{t('auth.email')}</TableHead>
                <TableHead>{t('admin.userRole')}</TableHead>
                <TableHead>{t('admin.userStatus')}</TableHead>
                <TableHead className="hidden lg:table-cell">{t('admin.registeredAt')}</TableHead>
                <TableHead className="w-12 text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedUsers.map((item) => {
                const protectedUser = isProtected(item)
                const isSuspended = item.status === 'suspended'
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-primary/10 text-sm font-semibold text-primary">
                          {(item.name || item.email || '?').slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">{item.name || '—'}</p>
                          <p className="truncate text-xs text-muted-foreground md:hidden">{item.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden max-w-[16rem] truncate md:table-cell">{item.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="rounded-[6px] capitalize">
                        {item.role === 'admin' ? t('admin.roleAdmin') : t('admin.roleUser')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <UserStatusBadge status={item.status || 'active'} t={t} />
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground lg:table-cell">
                      {formatDate(item.createdAt, locale)}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            disabled={busyId === item.id}
                            aria-label={t('admin.actions')}
                          >
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-44 rounded-[6px]">
                          <DropdownMenuItem onClick={() => setSelectedUser(item)}>
                            <Eye />
                            {t('admin.userDetails')}
                          </DropdownMenuItem>
                          {!protectedUser ? (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleSuspend(item)}>
                                {isSuspended ? <UserCheck /> : <UserX />}
                                {isSuspended ? t('admin.reactivateUser') : t('admin.suspendUser')}
                              </DropdownMenuItem>
                              <DropdownMenuItem variant="destructive" onClick={() => setDeleteTarget(item)}>
                                <Trash2 />
                                {t('admin.deleteUser')}
                              </DropdownMenuItem>
                            </>
                          ) : null}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={Boolean(selectedUser)} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DialogContent className="max-w-md rounded-[6px]">
          <DialogHeader>
            <DialogTitle>{t('admin.userDetails')}</DialogTitle>
          </DialogHeader>
          {selectedUser ? (
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{t('admin.userColumn')}</dt>
                <dd className="mt-1 font-medium text-foreground">{selectedUser.name || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{t('auth.email')}</dt>
                <dd className="mt-1 text-foreground">{selectedUser.email}</dd>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{t('admin.userRole')}</dt>
                  <dd className="mt-2">
                    <Badge variant="outline" className="rounded-[6px]">
                      {selectedUser.role === 'admin' ? t('admin.roleAdmin') : t('admin.roleUser')}
                    </Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{t('admin.userStatus')}</dt>
                  <dd className="mt-2">
                    <UserStatusBadge status={selectedUser.status || 'active'} t={t} />
                  </dd>
                </div>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{t('admin.registeredAt')}</dt>
                <dd className="mt-1 text-foreground">{formatDate(selectedUser.createdAt, locale)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">ID</dt>
                <dd className="mt-1 break-all font-mono text-xs text-muted-foreground">{selectedUser.id}</dd>
              </div>
            </dl>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="rounded-[6px]">
          <AlertDialogHeader>
            <AlertDialogTitle>{t('admin.confirmDeleteUser')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('admin.confirmDeleteUserBody').replace('{name}', deleteTarget?.name || deleteTarget?.email || '')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              {t('admin.deleteUser')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
