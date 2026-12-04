import Alpine from 'alpinejs'

Alpine.data('alert', function () {
  return {
    isVisible: false,
    dismiss() {
      this.isVisible = false
    },
    init() {
      setTimeout(() => {
        this.isVisible = true
      }, 80)
      setTimeout(() => {
        this.dismiss()
      }, 5000)
    },
  }
})

Alpine.data('themeToggle', function () {
  return {
    theme: 'light',
    init() {
      this.theme = this.$el.dataset.initialTheme || 'light'
    },
    toggle() {
      const next = this.theme === 'dark' ? 'light' : 'dark'
      this.theme = next
      document.documentElement.setAttribute('data-theme', next)
      document.cookie = `app_theme=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`
    },
  }
})

Alpine.data('topbarSearch', function () {
  return {
    query: '',
    open: false,
    expanded: false,
    loading: false,
    users: [],
    tracks: [],
    init() {
      const input = this.$el.querySelector('input[name="q"]')
      if (input && input.value) {
        this.query = input.value
        this.expanded = true
      }
    },
    expandSearch() {
      this.expanded = true
      this.$nextTick(() => {
        const input = this.$refs.searchInput
        if (input) {
          input.focus()
        }
      })
    },
    collapseSearch() {
      this.open = false
      this.expanded = false
    },
    handleClickOutside() {
      this.open = false
      if (!this.query.trim()) {
        this.expanded = false
      }
    },
    async search() {
      const q = this.query.trim()
      if (!q) {
        this.open = false
        this.users = []
        this.tracks = []
        return
      }
      this.open = true
      this.loading = true
      try {
        const res = await fetch(`/search/suggest?q=${encodeURIComponent(q)}`, {
          headers: { Accept: 'application/json' },
        })
        if (res.ok) {
          const data = await res.json()
          this.users = data.users || []
          this.tracks = data.tracks || []
        }
      } catch {
        this.users = []
        this.tracks = []
      } finally {
        this.loading = false
      }
    },
  }
})

Alpine.data('profileEditor', function () {
  const FRAME_SIZE = 180
  const OUTPUT_SIZE = 400

  return {
    editField: '',
    nameText: '',
    statusText: '',
    selectedFileName: '',
    previewSrc: '',
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    startOffsetX: 0,
    startOffsetY: 0,
    imgNaturalW: 0,
    imgNaturalH: 0,
    baseScale: 1,
    removeAvatarFlag: false,
    selectedBannerPreset: '',
    selectedBannerFileName: '',
    bannerPreviewSrc: '',
    removeBannerFlag: false,

    init() {
      this.editField = this.$el.dataset.initialModal || ''
      this.nameText = this.$el.dataset.name || ''
      this.statusText = this.$el.dataset.status || ''
      this.selectedBannerPreset = this.$el.dataset.bannerPreset || 'default'
    },

    openEdit(field) {
      this.resetAvatarSelection()
      this.resetBannerSelection()
      this.editField = field
    },

    closeEdit() {
      this.resetAvatarSelection()
      this.resetBannerSelection()
      this.editField = ''
    },

    resetBannerSelection() {
      if (this.bannerPreviewSrc) {
        URL.revokeObjectURL(this.bannerPreviewSrc)
      }
      this.bannerPreviewSrc = ''
      this.selectedBannerFileName = ''
      this.removeBannerFlag = false
      this.selectedBannerPreset = this.$el.dataset.bannerPreset || 'default'
    },

    selectBannerPreset(preset) {
      this.selectedBannerPreset = preset
      if (this.bannerPreviewSrc) {
        URL.revokeObjectURL(this.bannerPreviewSrc)
      }
      this.bannerPreviewSrc = ''
      this.selectedBannerFileName = ''
      const fileInput = this.$el.querySelector('#profile-banner')
      if (fileInput) {
        fileInput.value = ''
      }
    },

    onBannerFileChange(event) {
      const file = event.target.files?.[0]
      if (!file) {
        this.resetBannerSelection()
        return
      }
      this.selectedBannerFileName = file.name
      this.selectedBannerPreset = ''
      if (this.bannerPreviewSrc) {
        URL.revokeObjectURL(this.bannerPreviewSrc)
      }
      this.bannerPreviewSrc = URL.createObjectURL(file)
    },

    resetBannerToDefault(form) {
      const fileInput = form.querySelector('#profile-banner')
      if (fileInput) {
        fileInput.value = ''
      }
      this.selectedBannerPreset = ''
      this.removeBannerFlag = true
      this.$nextTick(() => {
        form.submit()
      })
    },

    resetAvatarSelection() {
      if (this.previewSrc) {
        URL.revokeObjectURL(this.previewSrc)
      }
      this.previewSrc = ''
      this.selectedFileName = ''
      this.zoom = 1
      this.offsetX = 0
      this.offsetY = 0
      this.dragging = false
      this.removeAvatarFlag = false
    },

    onFileChange(event) {
      const file = event.target.files?.[0]
      if (!file) {
        this.resetAvatarSelection()
        return
      }
      this.selectedFileName = file.name
      const url = URL.createObjectURL(file)
      const img = new Image()
      img.onload = () => {
        if (this.previewSrc) {
          URL.revokeObjectURL(this.previewSrc)
        }
        this.imgNaturalW = img.naturalWidth
        this.imgNaturalH = img.naturalHeight
        this.baseScale = Math.max(FRAME_SIZE / img.naturalWidth, FRAME_SIZE / img.naturalHeight)
        this.zoom = 1
        this.offsetX = 0
        this.offsetY = 0
        this.previewSrc = url
      }
      img.src = url
    },

    clampOffsets() {
      const displayW = this.imgNaturalW * this.baseScale * this.zoom
      const displayH = this.imgNaturalH * this.baseScale * this.zoom
      const maxX = Math.max(0, (displayW - FRAME_SIZE) / 2)
      const maxY = Math.max(0, (displayH - FRAME_SIZE) / 2)
      this.offsetX = Math.max(-maxX, Math.min(maxX, this.offsetX))
      this.offsetY = Math.max(-maxY, Math.min(maxY, this.offsetY))
    },

    onZoomInput() {
      this.clampOffsets()
    },

    onPointerDown(event) {
      this.dragging = true
      this.dragStartX = event.clientX
      this.dragStartY = event.clientY
      this.startOffsetX = this.offsetX
      this.startOffsetY = this.offsetY
      event.currentTarget.setPointerCapture(event.pointerId)
    },

    onPointerMove(event) {
      if (!this.dragging) return
      this.offsetX = this.startOffsetX + (event.clientX - this.dragStartX)
      this.offsetY = this.startOffsetY + (event.clientY - this.dragStartY)
      this.clampOffsets()
    },

    onPointerUp() {
      this.dragging = false
    },

    cropImageStyle() {
      const w = this.imgNaturalW * this.baseScale * this.zoom
      const h = this.imgNaturalH * this.baseScale * this.zoom
      return `width: ${w}px; height: ${h}px; transform: translate(calc(-50% + ${this.offsetX}px), calc(-50% + ${this.offsetY}px));`
    },

    submitForm(event) {
      const form = event.target
      if (this.editField !== 'avatar' || !this.previewSrc || this.removeAvatarFlag) {
        form.submit()
        return
      }

      const fileInput = form.querySelector('#profile-avatar')
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = OUTPUT_SIZE
        canvas.height = OUTPUT_SIZE
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          form.submit()
          return
        }

        const ratio = OUTPUT_SIZE / FRAME_SIZE
        const drawW = this.imgNaturalW * this.baseScale * this.zoom * ratio
        const drawH = this.imgNaturalH * this.baseScale * this.zoom * ratio
        const drawX = OUTPUT_SIZE / 2 - drawW / 2 + this.offsetX * ratio
        const drawY = OUTPUT_SIZE / 2 - drawH / 2 + this.offsetY * ratio

        ctx.drawImage(img, drawX, drawY, drawW, drawH)
        canvas.toBlob(
          (blob) => {
            if (blob && fileInput) {
              const dt = new DataTransfer()
              dt.items.add(new File([blob], 'avatar.jpg', { type: 'image/jpeg' }))
              fileInput.files = dt.files
            }
            form.submit()
          },
          'image/jpeg',
          0.92
        )
      }
      img.src = this.previewSrc
    },

    deleteAvatar(form) {
      const fileInput = form.querySelector('#profile-avatar')
      if (fileInput) {
        fileInput.value = ''
      }
      this.removeAvatarFlag = true
      this.$nextTick(() => {
        form.submit()
      })
    },
  }
})

Alpine.data('transferConfirm', function () {
  return {
    confirmOpen: false,
    recipientLabel: '',
    willLeave: false,
    validationError: '',
    pendingForm: null,

    requestConfirm(event) {
      const form = event.target
      this.validationError = ''

      const select = form.querySelector('select[name="newOwnerId"]')
      const emailInput = form.querySelector('input[name="newOwnerEmail"]')

      const selectedId = select ? String(select.value || '').trim() : ''
      const typedEmail = emailInput ? String(emailInput.value || '').trim() : ''

      if (emailInput && typedEmail && !emailInput.checkValidity()) {
        emailInput.reportValidity()
        return
      }

      if (!selectedId && !typedEmail) {
        this.validationError =
          select && emailInput
            ? 'Selecione um membro participante ou informe o e-mail do novo dono.'
            : select
              ? 'Selecione o novo dono da trilha para continuar.'
              : 'Informe o e-mail do novo dono da trilha para continuar.'
        return
      }

      if (typedEmail) {
        this.recipientLabel = typedEmail
      } else if (select && select.selectedOptions.length > 0) {
        this.recipientLabel =
          select.selectedOptions[0].textContent?.trim() || 'o usuário selecionado'
      } else {
        this.recipientLabel = 'o usuário selecionado'
      }

      const leaveCheckbox = form.querySelector('input[type="checkbox"][name="leaveAfterTransfer"]')
      const leaveHidden = form.querySelector('input[type="hidden"][name="leaveAfterTransfer"]')
      this.willLeave = Boolean(
        (leaveCheckbox && leaveCheckbox.checked) || (leaveHidden && leaveHidden.value === 'true')
      )

      this.pendingForm = form
      this.confirmOpen = true
    },

    cancelConfirm() {
      this.confirmOpen = false
      this.pendingForm = null
    },

    confirmSubmit() {
      const form = this.pendingForm
      this.confirmOpen = false
      this.pendingForm = null
      if (form) {
        form.submit()
      }
    },
  }
})

Alpine.start()
