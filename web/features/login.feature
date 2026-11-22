Feature: Đăng nhập Sauce Demo
  # TC-DEMO-001

  Scenario: Đăng nhập thành công với tài khoản chuẩn
    Given tôi ở trang đăng nhập Sauce Demo
    When tôi đăng nhập với tài khoản "standard_user" và mật khẩu "secret_sauce"
    Then tôi thấy trang danh sách sản phẩm
