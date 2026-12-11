from django.contrib.auth.models import User
from django.test import TestCase

from admin_interface.models import Theme
from admin_interface.templatetags.admin_interface_tags import (
    get_admin_interface_static,
)


class AdminInterfaceTemplatesTestCase(TestCase):
    changelist_url = "/en/admin/auth/user/"

    def setUp(self):
        user = User.objects.create_superuser(
            username="admin", email="admin@example.com", password="password"
        )
        self.client.force_login(user)
        script_url = get_admin_interface_static(
            "admin_interface/dropdown-filter/dropdown-filter.js"
        )
        self.dropdown_filter_script = (
            f'<script id="admin-interface-dropdown-filter" src="{script_url}" defer>'
        )

    def __set_list_filter_dropdown(self, value):
        theme = Theme.objects.get_active()
        theme.list_filter_dropdown = value
        theme.save()

    def test_dropdown_filter_script_is_loaded_once_and_deferred(self):
        # a parser-blocking script inside each filter lets the browser
        # paint the changelist half parsed, with the filters on the left
        self.__set_list_filter_dropdown(True)
        response = self.client.get(self.changelist_url)
        self.assertContains(response, self.dropdown_filter_script, count=1)

    def test_dropdown_filter_script_is_not_loaded_without_dropdown_filters(self):
        self.__set_list_filter_dropdown(False)
        response = self.client.get(self.changelist_url)
        self.assertNotContains(response, "dropdown-filter.js")

    def test_nav_sidebar_script_runs_before_the_content(self):
        # django applies the stored sidebar state in a deferred script,
        # after the content has been painted: the changelist shifts
        html = self.client.get(self.changelist_url).content.decode()
        script_index = html.index("admin_interface/nav-sidebar/nav-sidebar.js")
        self.assertLess(html.index('id="main"'), script_index)
        self.assertLess(script_index, html.index('id="toggle-nav-sidebar"'))

    def test_sticky_scrollable_script_is_loaded_once_and_deferred(self):
        # it fits the sticky sidebar and list filter once the page is parsed
        script_url = get_admin_interface_static(
            "admin_interface/sticky-scrollable/sticky-scrollable.js"
        )
        response = self.client.get(self.changelist_url)
        self.assertContains(response, f'<script src="{script_url}" defer>', count=1)

    def test_nav_sidebar_is_followed_by_the_content(self):
        # the css relies on "#nav-sidebar + .content": nothing in between
        response = self.client.get(self.changelist_url)
        self.assertRegex(
            # django < 5.0 renders the content in a div, then in a main
            response.content.decode(),
            r'</nav>\s*<(div|main) id="content-start"',
        )
