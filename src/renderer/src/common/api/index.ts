import { Playlist, Singer, Toplist } from '@renderer/common/types/music'
import { urlEncode } from '@renderer/common/utils/common'
import http from '@renderer/common/utils/http'
import { sampleSize } from 'lodash-es'

interface Res {
  code: number
  [key: string]: any
}

/**
 * 首页推荐数据
 */
export async function getRecommendData(_param) {
  const results = await Promise.all([getRecommendPlaylist(), getRecommendSinger(), getToplist()])
  return {
    recommendPlaylist: results[0],
    recommendSinger: results[1],
    recommendToplist: results[2].slice(0, 4),
  }
}

/**
 * 获取推荐歌单
 */
export async function getRecommendPlaylist(): Promise<Playlist[]> {
  const res: Res = await http.get(`/personalized?limit=60`)
  if (res.code === 200) {
    return sampleSize(res.result, 12)
  }
  return []
}

/**
 * 获取推荐歌手
 */
export async function getRecommendSinger(): Promise<Singer[]> {
  const res: Res = await http.get(`/top/artists?offset=0&limit=60`)
  if (res.code === 200) {
    return sampleSize(res.artists, 6)
  }
  return []
}

/**
 * 获取歌手列表
 */
export async function getSingerList(param: {
  pageNum: number
  pageSize: number
  type?: number
  area?: number
  initial?: number
}): Promise<any> {
  const limit = param.pageSize
  const offset = (param.pageNum - 1) * param.pageSize

  const params = {
    limit,
    offset,
    type: param.type ?? -1,
    area: param.area ?? -1,
    initial: param.initial,
  }
  return await http.get(`/artist/list`, { params })
}

/**
 * 获取歌单列表
 */
export async function getPlaylist(param: { pageNum: number; pageSize: number; cat: string }) {
  const params = {
    limit: param.pageSize,
    offset: (param.pageNum - 1) * param.pageSize,
    cat: param.cat,
  }
  return await http.get(`/top/playlist`, { params })
}

/**
 * 获取歌单详情
 */
export async function getPlaylistDetail(id: number) {
  const res: Res = await http.get(`/playlist/detail`, { params: { id, timestamp: Date.now() } })
  if (res.code === 200) {
    const ids = res.playlist.trackIds.map((t) => t.id).join()
    const res2: Res = await http.post(
      `/song/detail`,
      { ids },
      { params: { timestamp: Date.now() } },
    )
    if (res2.code === 200) {
      res.playlist.tracks = res2.songs
    }
  }
  return res
}

/**
 * 获取mv列表
 */
export async function getMvlist(param: {
  pageNum: number
  pageSize: number
  area?: string
  order?: string
}) {
  const params = {
    limit: param.pageSize,
    offset: (param.pageNum - 1) * param.pageSize,
    area: param.area,
    order: param.order,
  }
  return await http.get(`/mv/all`, { params })
}

/**
 * 获取评论列表
 */
export async function getCommentList(param: {
  threadId: string
  pageNum: number
  pageSize: number
  cursor: string
}): Promise<any> {
  const body = window.asrsea({
    rid: param.threadId,
    threadId: param.threadId,
    pageNo: param.pageNum,
    pageSize: param.pageSize,
    cursor: param.cursor,
    offset: '0',
    orderType: '1',
    csrf_token: '',
  })
  const config = {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  }
  return await http.post('https://music.163.com/weapi/comment/resource/comments/get', body, config)
}

/**
 * 获取歌曲详情
 */
export async function getSongDetail(id: number): Promise<any> {
  const res: Res = await http.get(`/song/detail`, { params: { ids: id } })
  if (res.code === 200) {
    return res.songs[0]
  }
}

/**
 * 获取歌曲音质详情
 */
export async function getSongMusicDetail(id: number): Promise<any> {
  const res: Res = await http.get(`/song/music/detail`, { params: { id } })
  if (res.code === 200) {
    return res.data
  }
}

/**
 * 获取歌曲url
 */
export async function getSongUrl(id: number, br: number): Promise<any> {
  const body = new URLSearchParams()
  body.append('types', 'url')
  body.append('id', String(id))
  body.append('source', 'netease')
  body.append('br', String(br || 320))
  body.append('s', window.crc32(urlEncode(String(id))))
  const config = {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  }
  return await http.post('https://music.gdstudio.org/api.php', body, config)
}

/**
 * 获取歌词
 */
export async function getLyric(id: number): Promise<any> {
  return await http.get(`/lyric/new?id=${id}`)
}

/**
 * 获取热搜
 */
export async function getHotSearch(): Promise<any> {
  return await http.get(`/search/hot/detail`)
}

/**
 * 搜索建议
 */
export async function getSuggest(keyword: string): Promise<any> {
  const body = window.asrsea({ s: keyword })
  const config = {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  }
  return await http.post(
    'https://interface.music.163.com/weapi/search/suggest/keyword',
    body,
    config,
  )
}

/**
 * 搜索歌单、歌手、专辑
 */
export async function getSuggestMultimatch(keyword: string): Promise<any> {
  const body = window.asrsea({ s: keyword })
  const config = {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  }
  return await http.post(
    'https://interface.music.163.com/weapi/search/suggest/multimatch',
    body,
    config,
  )
}

/**
 * 搜索歌曲
 */
export async function searchSongs(param: {
  keyword: string
  pageNum: number
  pageSize: number
}): Promise<any> {
  const limit = param.pageSize
  const offset = (param.pageNum - 1) * param.pageSize
  const body = window.asrsea({
    s: param.keyword,
    limit: limit,
    offset: offset,
    type: 1,
    strategy: 5,
    queryCorrect: true,
  })
  const config = {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  }
  return await http.post('https://interface.music.163.com/weapi/search/get', body, config)
}

/**
 * 获取某歌手的热门歌曲
 */
export async function getTopSongsOfSinger(param: { id: number; top: number }): Promise<any> {
  const body = window.asrsea(param)
  const config = {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  }
  return await http.post('https://interface.music.163.com/weapi/artist/top/song', body, config)
}

/**
 * 获取榜单列表
 */
export async function getToplist(): Promise<Toplist[]> {
  const res: Res = await http.get(`/toplist/detail`)
  if (res.code === 200) {
    return res.list
  }
  return []
}

/**
 * 获取相似MV列表
 */
export async function getSimiMvList(id: number): Promise<Res> {
  return await http.get(`/simi/mv?mvid=${id}`)
}

/**
 * 获取MV排行
 */
export async function getTopMvList(param: {
  pageSize: number
  pageNum: number
  area?: string
}): Promise<Res> {
  const params = {
    ...param,
    limit: param.pageSize,
    offset: (param.pageNum - 1) * param.pageSize,
  }
  return await http.get(`/top/mv`, { params })
}

/**
 * 获取歌手的MV
 */
export async function getSongerMvList(id: number): Promise<Res> {
  return await http.get(`/artist/mv?id=${id}`)
}

/**
 * 获取MV详情
 */
export async function getMvDetail(id: number): Promise<Res> {
  return await http.get(`/mv/detail?mvid=${id}`)
}

/**
 * 获取MV播放地址
 */
export async function getMvUrl(id: number): Promise<Res> {
  return await http.get(`/mv/url?id=${id}`)
}

/**
 * 获取MV评论
 */
export async function getMvComment(param: {
  id: number
  pageSize: number
  pageNum: number
  before?: number
}): Promise<Res> {
  const params = {
    ...param,
    limit: param.pageSize,
    offset: (param.pageNum - 1) * param.pageSize,
  }
  return await http.get(`/comment/mv`, { params })
}

/**
 * 获取歌曲评论
 */
export async function getSongComment(param: {
  id: number
  pageSize: number
  pageNum: number
  before?: number
}): Promise<Res> {
  const params = {
    ...param,
    limit: param.pageSize,
    offset: (param.pageNum - 1) * param.pageSize,
  }
  return await http.get(`/comment/music`, { params })
}

/**
 * 获取登录二维码的key
 */
export async function getQrcodeKey(): Promise<Res> {
  return await http.get(`/login/qr/key`, { params: { timestamp: Date.now() } })
}

/**
 * 获取登录二维码
 */
export async function getQrcode(key: string): Promise<Res> {
  return await http.get(`/login/qr/create`, {
    params: { key, qrimg: 1, timestamp: Date.now() },
  })
}

/**
 * 检测二维码扫码状态
 */
export async function qrcodeCheck(key: string): Promise<Res> {
  return await http.get(`/login/qr/check`, {
    params: { key, timestamp: Date.now() },
  })
}

/**
 * 检查登录状态
 */
export async function loginCheck(): Promise<Res> {
  return await http.get(`/login/status`, {
    params: { timestamp: Date.now() },
  })
}

/**
 * 发送手机验证码
 */
export async function sendCaptcha(phone: string): Promise<Res> {
  return await http.get(`/captcha/sent`, {
    params: { phone, timestamp: Date.now() },
  })
}

/**
 * 手机验证码登录
 */
export async function loginByPhone(params): Promise<Res> {
  return await http.get(`/login/cellphone`, {
    params: { ...params, timestamp: Date.now() },
  })
}

/**
 * 退出登录
 */
export async function logout(): Promise<Res> {
  return await http.get(`/logout`, {
    params: { timestamp: Date.now() },
  })
}

/**
 * 获取用户的推荐歌单
 */
export async function getUserRecommendList(): Promise<Playlist[]> {
  const res: Res = await http.get(`/recommend/resource`, {
    params: { timestamp: Date.now() },
  })
  return (res.recommend || []).slice(0, 12)
}

/**
 * 获取用户收藏的歌单
 */
export async function getMylikePlaylist(uid: number): Promise<any[]> {
  const res: Res = await http.get(`/user/playlist`, { params: { uid, timestamp: Date.now() } })
  return res.playlist || []
}

/**
 * 获取用户喜欢的歌手
 */
export async function getMylikeSingerlist(): Promise<any[]> {
  const res: Res = await http.get(`/artist/sublist`, { params: { timestamp: Date.now() } })
  return res.data || []
}

/**
 * 新建歌单
 */
export async function createPlaylist(params): Promise<Res> {
  return await http.get(`/playlist/create`, { params })
}

/**
 * 更新歌单
 */
export async function updatePlaylist(params): Promise<Res> {
  return await http.get(`/playlist/update`, { params })
}

/**
 * 删除歌单
 */
export async function deletePlaylist(params): Promise<Res> {
  return await http.get(`/playlist/delete`, { params })
}

/**
 * 对歌单添加或删除歌曲
 */
export async function operatePlaylist(params): Promise<Res> {
  return await http.get(`/playlist/tracks`, { params })
}

/**
 * 喜欢歌曲
 */
export async function likeSong(params): Promise<Res> {
  return await http.get(`/like`, { params: { ...params, timestamp: Date.now() } })
}

/**
 * 喜欢音乐列表
 */
export async function getLikeSongIdList(uid: number): Promise<any[]> {
  const res: Res = await http.get(`/likelist`, { params: { uid, timestamp: Date.now() } })
  return res.ids || []
}

/**
 * 收藏歌单
 */
export async function likePlaylist(params): Promise<Res> {
  return await http.get(`/playlist/subscribe`, { params: { ...params, timestamp: Date.now() } })
}

/**
 * 收藏歌手
 */
export async function likeSinger(params): Promise<Res> {
  return await http.get(`/artist/sub`, { params: { ...params, timestamp: Date.now() } })
}

/**
 * 每日推荐歌曲
 */
export async function getTodaySongs(): Promise<Res> {
  return await http.get(`/recommend/songs`, { params: { timestamp: Date.now() } })
}

/**
 * 每日推荐歌曲-不感兴趣
 */
export async function todaySongDislike(id): Promise<Res> {
  return await http.get(`/recommend/songs/dislike`, { params: { id } })
}

/**
 * 最近播放-歌曲
 */
export async function getRecentSongList(): Promise<Res> {
  return await http.get(`/record/recent/song`)
}

/**
 * 获取歌曲url
 */
export async function getNewVersion(): Promise<any> {
  return await http.get('https://www.itcode.top/x-music/version.json')
}
