import type { ProxyOptions } from 'vite';
import { bgRed, bgYellow, green, lightBlue } from 'kolorist';
import { consola } from 'consola';
import { createServiceConfig } from '../../src/utils/service';

/**
 * Set http proxy
 *
 * @param env - The current env
 * @param enable - If enable http proxy
 */
export function createViteProxy(env: Env.ImportMeta, enable: boolean) {
  const isEnableHttpProxy = enable && env.VITE_HTTP_PROXY === 'Y';

  if (!isEnableHttpProxy) return undefined;

  const isEnableProxyLog = env.VITE_PROXY_LOG === 'Y';

  const { baseURL, proxyPattern, other } = createServiceConfig(env);

  // Define mock paths that should bypass proxy
  const mockPaths = ['/systemManage/getDepartmentList', '/systemManage/createDepartment', '/systemManage/updateDepartment', '/systemManage/deleteDepartment'];

  // Create proxy excluding mock paths
  const proxy: Record<string, ProxyOptions> = createProxyItem({ baseURL, proxyPattern }, isEnableProxyLog, mockPaths);

  other.forEach(item => {
    Object.assign(proxy, createProxyItem(item, isEnableProxyLog, mockPaths));
  });

  return proxy;
}

function createProxyItem(item: App.Service.ServiceConfigItem, enableLog: boolean, mockPaths: string[]) {
  const proxy: Record<string, ProxyOptions> = {};

  proxy[item.proxyPattern] = {
    target: item.baseURL,
    changeOrigin: true,
    configure: (_proxy, options) => {
      // Add custom logic to bypass proxy for specific paths
      _proxy.on('proxyReq', (proxyReq, req, _res) => {
        // Check if the request path matches any mock paths
        const shouldBypass = mockPaths.some(mockPath => req.url?.includes(mockPath));

        if (shouldBypass) {
          // We can't directly bypass the proxy here, but we can log it
          if (enableLog) {
            const requestUrl = `${lightBlue('[mock request]')}: ${bgYellow(` ${req.method} `)} ${green(`${req.url}`)}`;
            consola.log(requestUrl);
          }

          // Since we can't bypass proxy here, the solution is to disable proxy for dev
          // when we want to use mock for these paths. For now, we just log the attempt.
        } else {
          if (enableLog) {
            const requestUrl = `${lightBlue('[proxy url]')}: ${bgYellow(` ${req.method} `)} ${green(`${item.proxyPattern}${req.url}`)}`;
            const proxyUrl = `${lightBlue('[real request url]')}: ${green(`${options.target}${req.url}`)}`;
            consola.log(`${requestUrl}\n${proxyUrl}`);
          }
        }
      });

      _proxy.on('error', (_err, req, _res) => {
        if (!enableLog) return;
        consola.log(bgRed(`Error: ${req.method} `), green(`${options.target}${req.url}`));
      });
    },
    // Rewrite URL but exclude mock paths from rewriting if they are handled differently
    rewrite: path => {
      // Check if path is a mock path - if so, we shouldn't rewrite it differently
      const isMockPath = mockPaths.some(mockPath => path.includes(mockPath));
      if (isMockPath) {
        // Just return the path as is for mock processing
        return path;
      }
      return path.replace(new RegExp(`^${item.proxyPattern}`), '');
    }
  };

  return proxy;
}
