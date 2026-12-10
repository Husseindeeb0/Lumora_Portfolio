import { Image } from 'lucide-react'
import PageBannerRow from '../../../components/DashboardComponents/PageBannersComponents/PageBannerRow'
import PageHeader from '../../../components/DashboardComponents/Shared/PageHeader'
import { useGetPageBannersQuery } from '../../../clients/pageBannerApi'

/** The banner image at the top of the Gallery, Contact, Services and Collection pages. */
export default function PageBanners() {
  const { data: banners, isLoading } = useGetPageBannersQuery()

  return (
    <div>
      <PageHeader title="Page Banners" icon={Image} />

      <div className="dashboard-card hover:transform-none!">
        <div className="dashboard-card-header pt-4">Manage Page Banners</div>
        <div className="dashboard-card-body">
          <p className="mb-3 text-sm text-[#6c757d]">Wide (landscape) images look best; they cover the full width of the page.</p>
          <div className="table-responsive">
            <table className="data-table striped hover">
              <thead>
                <tr>
                  <th>Page Title</th>
                  <th>Current Banner</th>
                  <th>Change Banner</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={3} className="text-center! text-[#888]">
                      Loading...
                    </td>
                  </tr>
                )}
                {banners?.map((banner) => <PageBannerRow key={banner.key} banner={banner} />)}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
