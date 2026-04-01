<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import gsap from 'gsap'

interface AnimatedCharactersProps {
  isTyping?: boolean
  showPassword?: boolean
  passwordLength?: number
}

const props = withDefaults(defineProps<AnimatedCharactersProps>(), {
  isTyping: false,
  showPassword: false,
  passwordLength: 0
})

const containerRef = ref<HTMLElement | null>(null)
const mouseRef = ref({ x: 0, y: 0 })
const rafIdRef = ref(0)

const purpleRef = ref<HTMLElement | null>(null)
const blackRef = ref<HTMLElement | null>(null)
const yellowRef = ref<HTMLElement | null>(null)
const orangeRef = ref<HTMLElement | null>(null)

const purpleFaceRef = ref<HTMLElement | null>(null)
const blackFaceRef = ref<HTMLElement | null>(null)
const yellowFaceRef = ref<HTMLElement | null>(null)
const orangeFaceRef = ref<HTMLElement | null>(null)

const yellowMouthRef = ref<HTMLElement | null>(null)

const purpleBlinkTimerRef = ref<ReturnType<typeof setTimeout>>()
const blackBlinkTimerRef = ref<ReturnType<typeof setTimeout>>()
const purplePeekTimerRef = ref<ReturnType<typeof setTimeout>>()

const isLookingRef = ref(false)
const lookingTimerRef = ref<ReturnType<typeof setTimeout>>()

const isHidingPassword = computed(() => props.passwordLength > 0 && !props.showPassword)
const isShowingPassword = computed(() => props.passwordLength > 0 && props.showPassword)

const stateRef = ref({
  isTyping: props.isTyping,
  isHidingPassword: isHidingPassword.value,
  isShowingPassword: isShowingPassword.value,
  isLooking: false
})

const quickToRef = ref<{
  purpleSkew: gsap.QuickToFunc
  blackSkew: gsap.QuickToFunc
  orangeSkew: gsap.QuickToFunc
  yellowSkew: gsap.QuickToFunc
  purpleX: gsap.QuickToFunc
  blackX: gsap.QuickToFunc
  purpleHeight: gsap.QuickToFunc
  purpleFaceLeft: gsap.QuickToFunc
  purpleFaceTop: gsap.QuickToFunc
  blackFaceLeft: gsap.QuickToFunc
  blackFaceTop: gsap.QuickToFunc
  orangeFaceX: gsap.QuickToFunc
  orangeFaceY: gsap.QuickToFunc
  yellowFaceX: gsap.QuickToFunc
  yellowFaceY: gsap.QuickToFunc
  mouthX: gsap.QuickToFunc
  mouthY: gsap.QuickToFunc
} | null>(null)

const calcPos = (el: HTMLElement) => {
  const rect = el.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 3
  const dx = mouseRef.value.x - cx
  const dy = mouseRef.value.y - cy
  return {
    faceX: Math.max(-15, Math.min(15, dx / 20)),
    faceY: Math.max(-10, Math.min(10, dy / 30)),
    bodySkew: Math.max(-6, Math.min(6, -dx / 120))
  }
}

const calcEyePos = (el: HTMLElement, maxDist: number) => {
  const r = el.getBoundingClientRect()
  const cx = r.left + r.width / 2
  const cy = r.top + r.height / 2
  const dx = mouseRef.value.x - cx
  const dy = mouseRef.value.y - cy
  const dist = Math.min(Math.sqrt(dx ** 2 + dy ** 2), maxDist)
  const angle = Math.atan2(dy, dx)
  return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist }
}

const tick = () => {
  const container = containerRef.value
  if (!container) return

  const qt = quickToRef.value
  if (!qt) return

  const {
    isTyping: typing,
    isHidingPassword: hiding,
    isShowingPassword: showing,
    isLooking: looking
  } = stateRef.value

  if (purpleRef.value && !showing) {
    const pp = calcPos(purpleRef.value)
    if (typing || hiding) {
      qt.purpleSkew(pp.bodySkew - 12)
      qt.purpleX(40)
      qt.purpleHeight(440)
    } else {
      qt.purpleSkew(pp.bodySkew)
      qt.purpleX(0)
      qt.purpleHeight(400)
    }
  }

  if (blackRef.value && !showing) {
    const bp = calcPos(blackRef.value)
    if (looking) {
      qt.blackSkew(bp.bodySkew * 1.5 + 10)
      qt.blackX(20)
    } else if (typing || hiding) {
      qt.blackSkew(bp.bodySkew * 1.5)
      qt.blackX(0)
    } else {
      qt.blackSkew(bp.bodySkew)
      qt.blackX(0)
    }
  }

  if (orangeRef.value && !showing) {
    const op = calcPos(orangeRef.value)
    qt.orangeSkew(op.bodySkew)
  }

  if (yellowRef.value && !showing) {
    const yp = calcPos(yellowRef.value)
    qt.yellowSkew(yp.bodySkew)
  }

  if (purpleRef.value && !showing && !looking) {
    const pp = calcPos(purpleRef.value)
    const purpleFaceX = pp.faceX >= 0 ? Math.min(25, pp.faceX * 1.5) : pp.faceX
    qt.purpleFaceLeft(45 + purpleFaceX)
    qt.purpleFaceTop(40 + pp.faceY)
  }

  if (blackRef.value && !showing && !looking) {
    const bp = calcPos(blackRef.value)
    qt.blackFaceLeft(26 + bp.faceX)
    qt.blackFaceTop(32 + bp.faceY)
  }

  if (orangeRef.value && !showing) {
    const op = calcPos(orangeRef.value)
    qt.orangeFaceX(op.faceX)
    qt.orangeFaceY(op.faceY)
  }

  if (yellowRef.value && !showing) {
    const yp = calcPos(yellowRef.value)
    qt.yellowFaceX(yp.faceX)
    qt.yellowFaceY(yp.faceY)
  }

  if (yellowRef.value && !showing) {
    const yp = calcPos(yellowRef.value)
    qt.mouthX(yp.faceX)
    qt.mouthY(yp.faceY)
  }

  if (!showing) {
    const allPupils = container.querySelectorAll('.pupil')
    allPupils.forEach((p) => {
      const el = p as HTMLElement
      const maxDist = Number(el.dataset.maxDistance) || 5
      const ePos = calcEyePos(el, maxDist)
      gsap.set(el, { x: ePos.x, y: ePos.y })
    })

    if (!looking) {
      const allEyeballs = container.querySelectorAll('.eyeball')
      allEyeballs.forEach((eb) => {
        const el = eb as HTMLElement
        const maxDist = Number(el.dataset.maxDistance) || 10
        const pupil = el.querySelector('.eyeball-pupil') as HTMLElement
        if (!pupil) return
        const ePos = calcEyePos(el, maxDist)
        gsap.set(pupil, { x: ePos.x, y: ePos.y })
      })
    }
  }

  rafIdRef.value = requestAnimationFrame(tick)
}

const onMove = (e: MouseEvent) => {
  mouseRef.value = { x: e.clientX, y: e.clientY }
}

const applyLookAtEachOther = () => {
  const qt = quickToRef.value
  if (qt) {
    qt.purpleFaceLeft(55)
    qt.purpleFaceTop(65)
    qt.blackFaceLeft(32)
    qt.blackFaceTop(12)
  }
  purpleRef.value?.querySelectorAll('.eyeball-pupil').forEach((p) => {
    gsap.to(p, { x: 3, y: 4, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
  })
  blackRef.value?.querySelectorAll('.eyeball-pupil').forEach((p) => {
    gsap.to(p, { x: 0, y: -4, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
  })
}

const applyHidingPassword = () => {
  const qt = quickToRef.value
  if (qt) {
    qt.purpleFaceLeft(55)
    qt.purpleFaceTop(65)
    qt.blackFaceLeft(32)
    qt.blackFaceTop(12)
  }
  purpleRef.value?.querySelectorAll('.eyeball-pupil').forEach((p) => {
    gsap.killTweensOf(p)
    gsap.set(p, { x: 3, y: 4, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
  })
  blackRef.value?.querySelectorAll('.eyeball-pupil').forEach((p) => {
    gsap.killTweensOf(p)
    gsap.set(p, { x: 0, y: -4, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
  })
}

const applyShowPassword = () => {
  const qt = quickToRef.value
  if (qt) {
    qt.purpleSkew(0)
    qt.blackSkew(0)
    qt.orangeSkew(0)
    qt.yellowSkew(0)
    qt.purpleX(0)
    qt.blackX(0)
    qt.purpleHeight(400)

    // 角色侧过头去不看的
    qt.purpleFaceLeft(70)  // 转向右侧
    qt.purpleFaceTop(40)
    qt.blackFaceLeft(45)   // 转向右侧
    qt.blackFaceTop(32)
    qt.orangeFaceX(80 - 82) // 转向右侧
    qt.orangeFaceY(90 - 90)
    qt.yellowFaceX(60 - 52) // 转向右侧
    qt.yellowFaceY(40 - 40)
    qt.mouthX(50 - 40)     // 嘴巴转向右侧
    qt.mouthY(0)
  }

  // 眼睛看向远处（不看的方向）
  purpleRef.value?.querySelectorAll('.eyeball-pupil').forEach((p) => {
    gsap.killTweensOf(p)
    gsap.set(p, { x: -8, y: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
  })
  blackRef.value?.querySelectorAll('.eyeball-pupil').forEach((p) => {
    gsap.killTweensOf(p)
    gsap.set(p, { x: -8, y: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
  })
  orangeRef.value?.querySelectorAll('.pupil').forEach((p) => {
    gsap.killTweensOf(p)
    gsap.set(p, { x: -10, y: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
  })
  yellowRef.value?.querySelectorAll('.pupil').forEach((p) => {
    gsap.killTweensOf(p)
    gsap.set(p, { x: -10, y: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
  })
}

onMounted(() => {
  if (
    !purpleRef.value ||
    !blackRef.value ||
    !orangeRef.value ||
    !yellowRef.value ||
    !purpleFaceRef.value ||
    !blackFaceRef.value ||
    !orangeFaceRef.value ||
    !yellowFaceRef.value ||
    !yellowMouthRef.value
  )
    return

  const qt = {
    purpleSkew: gsap.quickTo(purpleRef.value, 'skewX', {
      duration: 0.3,
      ease: 'power2.out'
    }),
    blackSkew: gsap.quickTo(blackRef.value, 'skewX', {
      duration: 0.3,
      ease: 'power2.out'
    }),
    orangeSkew: gsap.quickTo(orangeRef.value, 'skewX', {
      duration: 0.3,
      ease: 'power2.out'
    }),
    yellowSkew: gsap.quickTo(yellowRef.value, 'skewX', {
      duration: 0.3,
      ease: 'power2.out'
    }),
    purpleX: gsap.quickTo(purpleRef.value, 'x', { duration: 0.3, ease: 'power2.out' }),
    blackX: gsap.quickTo(blackRef.value, 'x', { duration: 0.3, ease: 'power2.out' }),
    purpleHeight: gsap.quickTo(purpleRef.value, 'height', {
      duration: 0.3,
      ease: 'power2.out'
    }),
    purpleFaceLeft: gsap.quickTo(purpleFaceRef.value, 'left', {
      duration: 0.3,
      ease: 'power2.out'
    }),
    purpleFaceTop: gsap.quickTo(purpleFaceRef.value, 'top', {
      duration: 0.3,
      ease: 'power2.out'
    }),
    blackFaceLeft: gsap.quickTo(blackFaceRef.value, 'left', {
      duration: 0.3,
      ease: 'power2.out'
    }),
    blackFaceTop: gsap.quickTo(blackFaceRef.value, 'top', {
      duration: 0.3,
      ease: 'power2.out'
    }),
    orangeFaceX: gsap.quickTo(orangeFaceRef.value, 'x', {
      duration: 0.2,
      ease: 'power2.out'
    }),
    orangeFaceY: gsap.quickTo(orangeFaceRef.value, 'y', {
      duration: 0.2,
      ease: 'power2.out'
    }),
    yellowFaceX: gsap.quickTo(yellowFaceRef.value, 'x', {
      duration: 0.2,
      ease: 'power2.out'
    }),
    yellowFaceY: gsap.quickTo(yellowFaceRef.value, 'y', {
      duration: 0.2,
      ease: 'power2.out'
    }),
    mouthX: gsap.quickTo(yellowMouthRef.value, 'x', {
      duration: 0.2,
      ease: 'power2.out'
    }),
    mouthY: gsap.quickTo(yellowMouthRef.value, 'y', {
      duration: 0.2,
      ease: 'power2.out'
    })
  }
  quickToRef.value = qt

  gsap.set('.pupil', { x: 0, y: 0 })
  gsap.set('.eyeball-pupil', { x: 0, y: 0 })

  window.addEventListener('mousemove', onMove, { passive: true })
  rafIdRef.value = requestAnimationFrame(tick)

  const purpleEyeballs = purpleRef.value?.querySelectorAll('.eyeball')
  if (purpleEyeballs?.length) {
    const scheduleBlink = () => {
      purpleBlinkTimerRef.value = setTimeout(
        () => {
          purpleEyeballs.forEach((el) => {
            gsap.to(el, { height: 2, duration: 0.08, ease: 'power2.in' })
          })
          setTimeout(() => {
            purpleEyeballs.forEach((el) => {
              const size = Number((el as HTMLElement).style.width.replace('px', '')) || 18
              gsap.to(el, { height: size, duration: 0.08, ease: 'power2.out' })
            })
            scheduleBlink()
          }, 150)
        },
        Math.random() * 4000 + 3000
      )
    }
    scheduleBlink()
  }

  const blackEyeballs = blackRef.value?.querySelectorAll('.eyeball')
  if (blackEyeballs?.length) {
    const scheduleBlink = () => {
      blackBlinkTimerRef.value = setTimeout(
        () => {
          blackEyeballs.forEach((el) => {
            gsap.to(el, { height: 2, duration: 0.08, ease: 'power2.in' })
          })
          setTimeout(() => {
            blackEyeballs.forEach((el) => {
              const size = Number((el as HTMLElement).style.width.replace('px', '')) || 16
              gsap.to(el, { height: size, duration: 0.08, ease: 'power2.out' })
            })
            scheduleBlink()
          }, 150)
        },
        Math.random() * 4000 + 3000
      )
    }
    scheduleBlink()
  }
})

onUnmounted(() => {
  window.removeEventListener('mousemove', onMove)
  cancelAnimationFrame(rafIdRef.value)
  clearTimeout(purpleBlinkTimerRef.value)
  clearTimeout(blackBlinkTimerRef.value)
  clearTimeout(purplePeekTimerRef.value)
  clearTimeout(lookingTimerRef.value)
})

watch([() => props.isTyping, isShowingPassword], ([newTyping, newShowing]) => {
  stateRef.value.isTyping = newTyping
  stateRef.value.isShowingPassword = newShowing
  stateRef.value.isHidingPassword = isHidingPassword.value

  if (newTyping && !newShowing) {
    isLookingRef.value = true
    stateRef.value.isLooking = true
    applyLookAtEachOther()

    clearTimeout(lookingTimerRef.value)
    lookingTimerRef.value = setTimeout(() => {
      isLookingRef.value = false
      stateRef.value.isLooking = false
      purpleRef.value?.querySelectorAll('.eyeball-pupil').forEach((p) => {
        gsap.killTweensOf(p)
      })
    }, 800)
  } else {
    clearTimeout(lookingTimerRef.value)
    isLookingRef.value = false
    stateRef.value.isLooking = false
  }
})

watch([isHidingPassword, isShowingPassword], ([hiding, showing]) => {
  if (showing) {
    applyShowPassword()
  } else if (hiding) {
    applyHidingPassword()
  }
})

watch([isShowingPassword, () => props.passwordLength], ([showing, pwdLength]) => {
  if (!showing || pwdLength <= 0) {
    clearTimeout(purplePeekTimerRef.value)
    return
  }

  const purpleEyePupils = purpleRef.value?.querySelectorAll('.eyeball-pupil')
  if (!purpleEyePupils?.length) return

  const schedulePeek = () => {
    purplePeekTimerRef.value = setTimeout(
      () => {
        purpleEyePupils.forEach((p) => {
          gsap.to(p, {
            x: 4,
            y: 5,
            duration: 0.3,
            ease: 'power2.out',
            overwrite: 'auto'
          })
        })
        const qt = quickToRef.value
        if (qt) {
          qt.purpleFaceLeft(20)
          qt.purpleFaceTop(35)
        }

        setTimeout(() => {
          purpleEyePupils.forEach((p) => {
            gsap.to(p, {
              x: -4,
              y: -4,
              duration: 0.3,
              ease: 'power2.out',
              overwrite: 'auto'
            })
          })
          schedulePeek()
        }, 800)
      },
      Math.random() * 3000 + 2000
    )
  }
  schedulePeek()
})
</script>

<template>
  <div ref="containerRef" style="position: relative; width: 550px; height: 400px">
    <div
      ref="purpleRef"
      style="
        position: absolute;
        bottom: 0;
        left: 70px;
        width: 180px;
        height: 400px;
        background-color: #6c3ff5;
        border-radius: 10px 10px 0 0;
        z-index: 1;
        transform-origin: bottom center;
        will-change: transform;
      "
    >
      <div
        ref="purpleFaceRef"
        style="
          position: absolute;
          display: flex;
          gap: 32px;
          left: 45px;
          top: 40px;
        "
      >
        <div
          class="eyeball"
          data-max-distance="5"
          style="
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background-color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            will-change: height;
          "
        >
          <div
            class="eyeball-pupil"
            style="
              width: 7px;
              height: 7px;
              border-radius: 50%;
              background-color: #2d2d2d;
              will-change: transform;
            "
          />
        </div>
        <div
          class="eyeball"
          data-max-distance="5"
          style="
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background-color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            will-change: height;
          "
        >
          <div
            class="eyeball-pupil"
            style="
              width: 7px;
              height: 7px;
              border-radius: 50%;
              background-color: #2d2d2d;
              will-change: transform;
            "
          />
        </div>
      </div>
    </div>

    <div
      ref="blackRef"
      style="
        position: absolute;
        bottom: 0;
        left: 240px;
        width: 120px;
        height: 310px;
        background-color: #2d2d2d;
        border-radius: 8px 8px 0 0;
        z-index: 2;
        transform-origin: bottom center;
        will-change: transform;
      "
    >
      <div
        ref="blackFaceRef"
        style="
          position: absolute;
          display: flex;
          gap: 24px;
          left: 26px;
          top: 32px;
        "
      >
        <div
          class="eyeball"
          data-max-distance="4"
          style="
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background-color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            will-change: height;
          "
        >
          <div
            class="eyeball-pupil"
            style="
              width: 6px;
              height: 6px;
              border-radius: 50%;
              background-color: #2d2d2d;
              will-change: transform;
            "
          />
        </div>
        <div
          class="eyeball"
          data-max-distance="4"
          style="
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background-color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            will-change: height;
          "
        >
          <div
            class="eyeball-pupil"
            style="
              width: 6px;
              height: 6px;
              border-radius: 50%;
              background-color: #2d2d2d;
              will-change: transform;
            "
          />
        </div>
      </div>
    </div>

    <div
      ref="orangeRef"
      style="
        position: absolute;
        bottom: 0;
        left: 0;
        width: 240px;
        height: 200px;
        background-color: #ff9b6b;
        border-radius: 120px 120px 0 0;
        z-index: 3;
        transform-origin: bottom center;
        will-change: transform;
      "
    >
      <div
        ref="orangeFaceRef"
        style="
          position: absolute;
          display: flex;
          gap: 32px;
          left: 82px;
          top: 90px;
        "
      >
        <div
          class="pupil"
          data-max-distance="5"
          style="
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background-color: #2d2d2d;
            will-change: transform;
          "
        />
        <div
          class="pupil"
          data-max-distance="5"
          style="
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background-color: #2d2d2d;
            will-change: transform;
          "
        />
      </div>
    </div>

    <div
      ref="yellowRef"
      style="
        position: absolute;
        bottom: 0;
        left: 310px;
        width: 140px;
        height: 230px;
        background-color: #e8d754;
        border-radius: 70px 70px 0 0;
        z-index: 4;
        transform-origin: bottom center;
        will-change: transform;
      "
    >
      <div
        ref="yellowFaceRef"
        style="
          position: absolute;
          display: flex;
          gap: 24px;
          left: 52px;
          top: 40px;
        "
      >
        <div
          class="pupil"
          data-max-distance="5"
          style="
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background-color: #2d2d2d;
            will-change: transform;
          "
        />
        <div
          class="pupil"
          data-max-distance="5"
          style="
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background-color: #2d2d2d;
            will-change: transform;
          "
        />
      </div>
      <div
        ref="yellowMouthRef"
        style="
          position: absolute;
          width: 80px;
          height: 4px;
          background-color: #2d2d2d;
          border-radius: 9999px;
          left: 40px;
          top: 88px;
        "
      />
    </div>
  </div>
</template>
