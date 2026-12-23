import { defineStore } from 'pinia'
import { store } from '@/store'
import { cloneDeep } from 'lodash-es'
import remainingRouter from '@/router/modules/remaining'
import { flatMultiLevelRoutes, generateRoute } from '@/utils/routerHelper'
import { CACHE_KEY, useCache } from '@/hooks/web/useCache'
import { useUserStoreWithOut } from '@/store/modules/user'

const { wsCache } = useCache()

/**
 * 超级管理员（super_admin）不展示的菜单，按组件名（componentName）匹配。
 * 说明：芋道超管默认拥有全部菜单，无法通过菜单授权屏蔽，故在生成动态路由时过滤。
 */
const SUPER_ADMIN_HIDDEN_COMPONENTS = ['PromoterTeamGroupMyData']

/** 递归过滤掉超级管理员不展示的菜单 */
const filterMenusForSuperAdmin = (
  menus: AppCustomRouteRecordRaw[]
): AppCustomRouteRecordRaw[] =>
  menus
    .filter((menu) => !SUPER_ADMIN_HIDDEN_COMPONENTS.includes(menu.componentName || ''))
    .map((menu) =>
      menu.children?.length ? { ...menu, children: filterMenusForSuperAdmin(menu.children) } : menu
    )

export interface PermissionState {
  routers: AppRouteRecordRaw[]
  addRouters: AppRouteRecordRaw[]
  menuTabRouters: AppRouteRecordRaw[]
}

export const usePermissionStore = defineStore('permission', {
  state: (): PermissionState => ({
    routers: [],
    addRouters: [],
    menuTabRouters: []
  }),
  getters: {
    getRouters(): AppRouteRecordRaw[] {
      return this.routers
    },
    getAddRouters(): AppRouteRecordRaw[] {
      return flatMultiLevelRoutes(cloneDeep(this.addRouters))
    },
    getMenuTabRouters(): AppRouteRecordRaw[] {
      return this.menuTabRouters
    }
  },
  actions: {
    async generateRoutes(): Promise<unknown> {
      return new Promise<void>(async (resolve) => {
        // 获得菜单列表，它在登录的时候，setUserInfoAction 方法中已经进行获取
        let res: AppCustomRouteRecordRaw[] = []
        const roleRouters = wsCache.get(CACHE_KEY.ROLE_ROUTERS)
        if (roleRouters) {
          res = roleRouters as AppCustomRouteRecordRaw[]
        }
        // 超级管理员：过滤掉仅面向业务人员的菜单
        if (useUserStoreWithOut().roles.includes('super_admin')) {
          res = filterMenusForSuperAdmin(res)
        }
        const routerMap: AppRouteRecordRaw[] = generateRoute(res)
        // 动态路由，404一定要放到最后面
        // preschooler：vue-router@4以后已支持静态404路由，此处可不再追加
        this.addRouters = routerMap.concat([
          {
            path: '/:path(.*)*',
            // redirect: '/404',
            component: () => import('@/views/Error/404.vue'),
            name: '404Page',
            meta: {
              hidden: true,
              breadcrumb: false
            }
          }
        ])
        // 渲染菜单的所有路由
        this.routers = cloneDeep(remainingRouter).concat(routerMap)
        resolve()
      })
    },
    setMenuTabRouters(routers: AppRouteRecordRaw[]): void {
      this.menuTabRouters = routers
    }
  },
  persist: false
})

export const usePermissionStoreWithOut = () => {
  return usePermissionStore(store)
}
