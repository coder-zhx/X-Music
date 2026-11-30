import { getNewVersion } from '@renderer/common/api'
import { compareVersions } from 'compare-versions'
import useModal from './useModal'

export default function useCheckUpdate() {
  const Modal = useModal()

  const checkUpdate = async () => {
    const res = await getNewVersion()
    if (res.code === 200) {
      if (compareVersions(res.version, window.__APP_VERSION__) > 0) {
        showUpateVersionModal(res)
      }
    }
  }

  const showUpateVersionModal = (res: any) => {
    if (!res.forceUpdate) {
      Modal.create({
        width: '420px',
        title: `发现新版本-${res.version}`,
        content: res.content || '新版已就绪，建议您下载安装～',
        closable: false,
        footer: [
          {
            text: '去下载',
            type: 'primary',
            onClick: () => {
              window.open('https://www.itcode.top/x-music')
            },
          },
        ],
      })
    } else {
      const modal = Modal.create({
        width: '420px',
        title: `发现新版本-${res.version}`,
        content: res.content || '新版已就绪，建议您下载安装～',
        footer: [
          {
            text: '关闭',
            type: 'default',
            onClick: () => {
              modal.close()
            },
          },
          {
            text: '去下载',
            type: 'primary',
            onClick: () => {
              window.open('https://www.itcode.top/x-music')
            },
          },
        ],
      })
    }
  }

  return {
    checkUpdate,
  }
}
